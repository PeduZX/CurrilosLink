USE CurriculosLink;

ALTER TABLE usuario
    ADD COLUMN tipoConta ENUM('candidato', 'recrutador', 'admin')
        NOT NULL DEFAULT 'candidato' AFTER senha;
