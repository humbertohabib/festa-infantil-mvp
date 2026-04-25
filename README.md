# Viva Festa Kids

MVP de site para uma empresa de festas infantis, em português do Brasil e pronto para deploy no Render.

## Recursos

- Página moderna com hero visual, serviços, endereço e chamada para WhatsApp.
- Formulário de contato com envio para endpoint Node.
- Banco de dados em memória para armazenar contatos durante a execução.
- Configuração `render.yaml` para deploy como Web Service.

## Rodar localmente

```bash
npm start
```

Depois acesse `http://localhost:3000`.

## Deploy no Render

1. Crie um Web Service no Render usando este repositório.
2. O Render detectará o `render.yaml`.
3. Confirme:
   - Build Command: `npm install`
   - Start Command: `npm start`

## Ajustes importantes

Troque o número do WhatsApp nos links `wa.me` em `public/index.html` antes de publicar para clientes reais.

O endpoint `GET /api/contatos` lista os contatos salvos em memória enquanto o servidor estiver ligado.
