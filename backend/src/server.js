const express = require("express");
const cors = require("cors");
const connection = require("../db/dbconfig");
const bcrypt = require("bcrypt");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const porta = Number(process.env.API_PORT || 3000);
const app = express();
const jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
const uploadRoot = path.join(__dirname, "..", "uploads");
const diplomaRoot = path.join(uploadRoot, "diplomas");

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use("/uploads", express.static(uploadRoot));

function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization || "";
    const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";
    if (!token) return res.status(401).json({ message: "Entre na sua conta para continuar." });
    try {
        req.usuario = jwt.verify(token, jwtSecret);
        return next();
    } catch {
        return res.status(401).json({ message: "Sua sessão expirou. Entre novamente." });
    }
}

function exigirPapel(...papeis) {
    return (req, res, next) => {
        if (!papeis.includes(req.usuario?.tipoConta)) {
            return res.status(403).json({ message: "Seu tipo de conta não permite acessar esta função." });
        }
        return next();
    };
}

function emitirToken(usuario) {
    return jwt.sign({ id: usuario.id, tipoConta: usuario.tipoConta }, jwtSecret, { expiresIn: "8h" });
}

function responderMigracaoPapelAusente(error, res) {
    if (error?.code === "ER_BAD_FIELD_ERROR" && String(error.sqlMessage || error.message).includes("tipoConta")) {
        res.status(503).json({ message: "Aplique a migração backend/db/migrations/001_tipo_conta.sql no banco CurriculosLink e tente novamente." });
        return true;
    }
    return false;
}

async function listarDiplomas(userId) {
    const pasta = path.join(diplomaRoot, String(userId));
    let arquivos;
    try {
        arquivos = await fs.readdir(pasta);
    } catch (error) {
        if (error.code === "ENOENT") return [];
        throw error;
    }

    const metadados = arquivos.filter((arquivo) => arquivo.endsWith(".json"));
    return Promise.all(metadados.map(async (arquivo) => {
        const dados = JSON.parse(await fs.readFile(path.join(pasta, arquivo), "utf8"));
        return {
            ...dados,
            url: `/uploads/diplomas/${userId}/${encodeURIComponent(dados.arquivo)}`,
        };
    }));
}

async function salvarDiplomas(userId, diplomas = []) {
    if (!Array.isArray(diplomas) || diplomas.length > 4) {
        throw new Error("Envie no máximo 4 diplomas por vez.");
    }

    const pasta = path.join(diplomaRoot, String(userId));
    await fs.mkdir(pasta, { recursive: true });
    const existentes = (await fs.readdir(pasta)).filter((arquivo) => arquivo.endsWith(".json")).length;
    if (existentes + diplomas.length > 12) throw new Error("Este perfil já atingiu o limite de 12 diplomas.");

    const salvos = [];
    for (const diploma of diplomas) {
        const nomeOriginal = typeof diploma?.nome === "string" ? path.basename(diploma.nome).slice(0, 160) : "";
        const extensao = path.extname(nomeOriginal).toLowerCase();
        const tipoPorExtensao = {
            ".pdf": "application/pdf",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
        }[extensao];
        if (!tipoPorExtensao || typeof diploma.conteudo !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(diploma.conteudo)) {
            throw new Error("Arquivo inválido. Envie diplomas em PDF, PNG ou JPG.");
        }

        const conteudo = Buffer.from(diploma.conteudo, "base64");
        if (!conteudo.length || conteudo.length > 4 * 1024 * 1024) throw new Error("Cada diploma pode ter no máximo 4 MB.");
        const assinaturaValida = extensao === ".pdf"
            ? conteudo.subarray(0, 5).toString("ascii") === "%PDF-"
            : extensao === ".png"
                ? conteudo.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
                : conteudo[0] === 0xff && conteudo[1] === 0xd8 && conteudo[2] === 0xff;
        if (!assinaturaValida) throw new Error(`O conteúdo de ${nomeOriginal} não corresponde ao tipo do arquivo.`);

        const idArquivo = crypto.randomUUID();
        const arquivo = `${idArquivo}${extensao}`;
        const metadado = `${idArquivo}.json`;
        await fs.writeFile(path.join(pasta, arquivo), conteudo, { flag: "wx" });
        await fs.writeFile(path.join(pasta, metadado), JSON.stringify({ nome: nomeOriginal, arquivo, tipo: tipoPorExtensao }), { flag: "wx" });
        salvos.push({ nome: nomeOriginal, arquivo, tipo: tipoPorExtensao, url: `/uploads/diplomas/${userId}/${encodeURIComponent(arquivo)}` });
    }
    return salvos;
}

function responderListaCurriculos(res) {
    const query = `SELECT u.id, u.nome, u.unidadeFederativa, u.cidade,
        i.funcao, i.situacao, i.linguagemProgramacao, i.habilidades, i.objetivo, i.softskills
        FROM usuario u INNER JOIN infoUsuario i ON i.idUsuario = u.id ORDER BY u.id DESC`;
    connection.query(query, (err, results) => {
        if (err) {
            console.error("Erro ao listar currículos:", err);
            return res.status(500).json({ message: "Erro ao carregar currículos." });
        }
        Promise.all(results.map(async (curriculo) => ({
            ...curriculo,
            diplomas: await listarDiplomas(curriculo.id),
        })))
            .then((curriculos) => res.json(curriculos))
            .catch((fileError) => {
                console.error("Erro ao carregar diplomas:", fileError);
                res.status(500).json({ message: "Erro ao carregar diplomas dos currículos." });
            });
    });
}

const userRoute = "/users";

app.post(`${userRoute}/register`, async (req, res) => {
    const {
        nome,
        email,
        senha,
        cpf,
        telefone,
        dataNascimento,
        idade,
        unidadeFederativa,
        cidade,
        tipoConta: tipoContaSolicitada,
    } = req.body;

    if (!["candidato", "recrutador"].includes(tipoContaSolicitada || "candidato")) {
        return res.status(400).json({ message: "Tipo de conta inválido." });
    }
    if (![nome, email, senha, cpf, telefone, dataNascimento, unidadeFederativa, cidade].every((valor) => typeof valor === "string" && valor.trim())
        || !Number.isInteger(Number(idade)) || Number(idade) < 0 || senha.length < 8) {
        return res.status(400).json({ message: "Confira os campos obrigatórios e use uma senha com pelo menos 8 caracteres." });
    }
    const tipoConta = tipoContaSolicitada || "candidato";

    bcrypt.hash(senha, 10, (err, hash) => {
        if (err) {
            console.error("Erro ao gerar hash da senha:", err);
            return res.status(500).json({ message: "Erro ao processar a senha" });
        }

        const query =
            "INSERT INTO usuario (nome, email, senha, tipoConta, idade, cpf, dataNascimento, telefone, unidadeFederativa, cidade) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        connection.query(query, [
                nome,
                email,
                hash,
                tipoConta,
                idade,
                cpf,
                dataNascimento,
                telefone,
                unidadeFederativa,
                cidade,
            ], (err, result) => {
                if (err) {
                    console.error("Erro ao cadastrar usuário:", err);
                    if (responderMigracaoPapelAusente(err, res)) return;
                    return res.status(500).json({ message: "Erro ao cadastrar usuário" });
                }
                return res.status(201).json({
                    message: "Usuário cadastrado com sucesso",
                    userId: result.insertId,
                    tipoConta,
                    token: emitirToken({ id: result.insertId, tipoConta }),
                });
            });
    });
});



app.post(`${userRoute}/login`, (req, res) => {
    const { email, senha } = req.body;

    if (typeof email !== "string" || typeof senha !== "string") {
        return res.status(400).json({ message: "Informe e-mail e senha." });
    }

    const query = "SELECT id, nome, email, senha, tipoConta FROM usuario WHERE email = ?";
    connection.query(query, [email], (err, results) => {
        if (err) {
            console.error("Erro ao buscar usuário:", err);
            if (responderMigracaoPapelAusente(err, res)) return;
            return res.status(500).json({ message: "Erro ao buscar usuário" });
        }
        if (results.length === 0) {
            return res.status(401).json({ message: "E-mail ou senha incorretos." });
        }

        const user = results[0];
        bcrypt.compare(senha, user.senha, (err, isMatch) => {
            if (err) {
                console.error("Erro ao comparar senhas:", err);
                return res.status(500).json({ message: "Erro ao processar a senha" });
            }
            if (!isMatch) {
                return res.status(401).json({ message: "E-mail ou senha incorretos." });
            }
            return res.status(200).json({
                message: "Login realizado com sucesso.",
                token: emitirToken(user),
                user: { id: user.id, nome: user.nome, email: user.email, tipoConta: user.tipoConta },
            });
        });
    });
});

app.get(`${userRoute}/:id`, autenticar, (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId < 1) {
        return res.status(400).json({ message: "ID de usuário inválido." });
    }
    if (req.usuario.id !== userId && req.usuario.tipoConta !== "admin") {
        return res.status(403).json({ message: "Você só pode acessar seu próprio perfil." });
    }

    const query = `
        SELECT u.id, u.nome, u.email, u.cpf, u.idade, u.dataNascimento,
               u.telefone, u.unidadeFederativa, u.cidade,
               i.funcao, i.situacao, i.linguagemProgramacao,
               i.habilidades, i.objetivo, i.softskills
        FROM usuario u
        LEFT JOIN infoUsuario i ON i.idUsuario = u.id
        WHERE u.id = ?
    `;
    connection.query(query, [userId], (err, results) => {
        if (err) {
            console.error("Erro ao carregar perfil:", err);
            return res.status(500).json({ message: "Erro ao carregar perfil." });
        }
        if (results.length === 0) return res.status(404).json({ message: "Perfil não encontrado." });
        return res.json(results[0]);
    });
});

app.put(`${userRoute}/:id`, autenticar, (req, res) => {
    const userId = Number(req.params.id);
    const {
        nome, email, cpf, idade, dataNascimento, telefone, unidadeFederativa, cidade,
        funcao, situacao, linguagemProgramacao, habilidades, objetivo, softskills,
    } = req.body ?? {};

    if (!Number.isInteger(userId) || userId < 1) {
        return res.status(400).json({ message: "ID de usuário inválido." });
    }
    if (req.usuario.id !== userId && req.usuario.tipoConta !== "admin") {
        return res.status(403).json({ message: "Você só pode editar seu próprio perfil." });
    }

    connection.beginTransaction((transactionError) => {
        if (transactionError) return res.status(500).json({ message: "Erro ao iniciar atualização." });

        const rollback = (error, message) => {
            console.error(message, error);
            connection.rollback(() => res.status(500).json({ message }));
        };

        const updateUser = `UPDATE usuario SET nome = ?, email = ?, cpf = ?, idade = ?,
            dataNascimento = ?, telefone = ?, unidadeFederativa = ?, cidade = ? WHERE id = ?`;
        connection.query(updateUser, [nome, email, cpf, idade, dataNascimento, telefone, unidadeFederativa, cidade, userId], (userError) => {
            if (userError) return rollback(userError, "Erro ao atualizar dados pessoais.");
            const upsertInfo = `INSERT INTO infoUsuario
                (idUsuario, funcao, situacao, linguagemProgramacao, habilidades, objetivo, softskills)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE funcao = VALUES(funcao), situacao = VALUES(situacao),
                linguagemProgramacao = VALUES(linguagemProgramacao), habilidades = VALUES(habilidades),
                objetivo = VALUES(objetivo), softskills = VALUES(softskills)`;
            connection.query(upsertInfo, [userId, funcao || null, situacao || "Não informado", linguagemProgramacao || null, habilidades || "Não informado", objetivo || null, softskills || null], (infoError) => {
                if (infoError) return rollback(infoError, "Erro ao atualizar currículo.");
                connection.commit((commitError) => {
                    if (commitError) return rollback(commitError, "Erro ao salvar alterações.");
                    return res.json({ message: "Perfil atualizado com sucesso." });
                });
            });
        });
    });
});

app.post(`${userRoute}/:id/curriculo`, autenticar, exigirPapel("candidato", "admin"), (req, res) => {
    const userId = Number(req.params.id);
    const { funcao, situacao, linguagemProgramacao, habilidades, objetivo, softskills, diplomas = [] } = req.body ?? {};
    if (!Number.isInteger(userId) || userId < 1 || !situacao || !habilidades) {
        return res.status(400).json({ message: "Preencha situação e habilidades do currículo." });
    }
    if (req.usuario.id !== userId && req.usuario.tipoConta !== "admin") {
        return res.status(403).json({ message: "Você só pode editar seu próprio currículo." });
    }
    if (!Array.isArray(diplomas) || diplomas.length > 4) {
        return res.status(400).json({ message: "Envie no máximo 4 diplomas por vez." });
    }

    const query = `INSERT INTO infoUsuario
        (idUsuario, funcao, situacao, linguagemProgramacao, habilidades, objetivo, softskills)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE funcao = VALUES(funcao), situacao = VALUES(situacao),
        linguagemProgramacao = VALUES(linguagemProgramacao), habilidades = VALUES(habilidades),
        objetivo = VALUES(objetivo), softskills = VALUES(softskills)`;
    connection.query(query, [userId, funcao || null, situacao, linguagemProgramacao || null, habilidades, objetivo || null, softskills || null], async (err) => {
        if (err) {
            console.error("Erro ao salvar currículo:", err);
            return res.status(500).json({ message: "Erro ao salvar currículo." });
        }
        try {
            const diplomasSalvos = await salvarDiplomas(userId, diplomas);
            return res.status(201).json({ message: "Currículo cadastrado com sucesso.", diplomas: diplomasSalvos });
        } catch (uploadError) {
            console.error("Erro ao salvar diplomas:", uploadError);
            return res.status(400).json({ message: uploadError.message || "Não foi possível salvar os diplomas." });
        }
    });
});

app.get("/curriculos", (req, res) => responderListaCurriculos(res));
app.get("/recrutador/curriculos", autenticar, exigirPapel("recrutador", "admin"), (req, res) => responderListaCurriculos(res));

app.get("/admin/usuarios", autenticar, exigirPapel("admin"), (req, res) => {
    connection.query("SELECT id, nome, email, tipoConta FROM usuario ORDER BY id DESC", (err, usuarios) => {
        if (err) {
            console.error("Erro ao listar contas:", err);
            return res.status(500).json({ message: "Erro ao carregar contas." });
        }
        return res.json(usuarios);
    });
});

app.patch("/admin/usuarios/:id", autenticar, exigirPapel("admin"), (req, res) => {
    const userId = Number(req.params.id);
    const { tipoConta } = req.body ?? {};
    if (!Number.isInteger(userId) || userId < 1 || !["candidato", "recrutador", "admin"].includes(tipoConta)) {
        return res.status(400).json({ message: "ID ou tipo de conta inválido." });
    }
    if (req.usuario.id === userId) {
        return res.status(400).json({ message: "Não é possível alterar o papel da sua própria conta." });
    }
    connection.query("UPDATE usuario SET tipoConta = ? WHERE id = ?", [tipoConta, userId], (err) => {
        if (err) {
            console.error("Erro ao alterar tipo de conta:", err);
            return res.status(500).json({ message: "Erro ao atualizar tipo de conta." });
        }
        return res.json({ message: "Tipo de conta atualizado." });
    });
});

app.listen(porta, () => console.log(`Rodando na porta ${porta}`));
