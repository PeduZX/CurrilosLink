-- Esquema para criar um banco novo do CurrilosLink.
-- Para um banco que ja existe, use migrations/001_tipo_conta.sql.
-- Este arquivo nao apaga banco nem tabelas existentes.

CREATE DATABASE IF NOT EXISTS CurriculosLink;
USE CurriculosLink;

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(299) NOT NULL,
    email VARCHAR(299) NOT NULL,
    senha VARCHAR(299) NOT NULL,
    tipoConta ENUM('candidato', 'recrutador', 'admin') NOT NULL DEFAULT 'candidato',
    idade INT NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    dataNascimento DATE NOT NULL,
    telefone VARCHAR(20) NOT NULL UNIQUE,
    unidadeFederativa VARCHAR(19) CHECK (unidadeFederativa IN (
        'Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará',
        'Distrito Federal', 'Espírito Santo', 'Goiás', 'Maranhão',
        'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais', 'Pará',
        'Paraíba', 'Paraná', 'Pernambuco', 'Piauí', 'Rio de Janeiro',
        'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia',
        'Roraima', 'Santa Catarina', 'São Paulo', 'Sergipe', 'Tocantins'
    )),
    cidade VARCHAR(299) NOT NULL
);

CREATE TABLE IF NOT EXISTS infoUsuario (
    idUsuario INT PRIMARY KEY,
    funcao VARCHAR(299),
    situacao VARCHAR(299) NOT NULL,
    linguagemProgramacao VARCHAR(299),
    habilidades VARCHAR(299) NOT NULL,
    objetivo VARCHAR(999),
    softskills VARCHAR(299),
    FOREIGN KEY (idUsuario) REFERENCES usuario(id) ON DELETE CASCADE
);

SELECT * FROM usuario;
SELECT * FROM infoUsuario;
