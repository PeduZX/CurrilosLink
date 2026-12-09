# Tipos de conta

Antes de executar `001_tipo_conta.sql`, confira se a coluna já existe:

```sql
SHOW COLUMNS FROM usuario LIKE 'tipoConta';
```

Execute a migração apenas se a consulta não retornar linhas. Ela adiciona a coluna `tipoConta`; contas existentes recebem `candidato` como valor padrão. O banco conectado ao projeto já possui essa coluna.

Para liberar a primeira conta administradora, depois da migração atualize manualmente a conta pelo e-mail:

```sql
UPDATE usuario
SET tipoConta = 'admin'
WHERE email = 'seu-email@exemplo.com';
```

O cadastro público permite criar contas de candidato ou recrutador. Ele não permite criar administradores.
