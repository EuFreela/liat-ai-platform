# Liat MCP

![Liat MCP Cover](public/cover.webp)

**Conhecimento conectado.**

A Liat MCP é um experimento em Inteligência Artificial que explora a integração entre modelos de linguagem, conhecimento externo e ferramentas por meio do **Model Context Protocol (MCP)**.

O projeto investiga como assistentes de IA podem ampliar suas capacidades ao acessar informações e serviços externos de maneira estruturada.

## Sobre o projeto

A plataforma possui duas interfaces principais:

- **Landing page:** apresenta o projeto, sua proposta e arquitetura.
- **Chat:** permite interagir com a Liat, um assistente de IA conectado a ferramentas e fontes externas de conhecimento.

A comunicação com os serviços de IA é realizada por um backend responsável pela orquestração das interações.

## Tecnologias

- React
- Vite
- Tailwind CSS
- Node.js
- Express
- Model Context Protocol (MCP)
- NVIDIA NIM

## Funcionalidades

- Interface institucional responsiva.
- Chat interativo com histórico de conversas.
- Integração com modelos de linguagem.
- Acesso a ferramentas externas via MCP.
- Contexto persistente de identidade e personalidade do assistente.
- Backend para gerenciamento e orquestração das interações.

## Arquitetura

O projeto utiliza uma arquitetura dividida em três partes:

1. **Frontend:** interface web desenvolvida com React.
2. **Backend:** responsável pelo processamento das mensagens e integração com os serviços de IA.
3. **Servidor MCP:** disponibiliza ferramentas e recursos externos para o assistente.

## Executando localmente

### Pré-requisitos

- Node.js 18 ou superior.
- Chave de API da NVIDIA.

### Instalação

Clone o repositório:

```bash
git clone <url-do-repositorio>
cd liat-mcp-website/site
```

Instale as dependências:

```bash
npm install
```

Configure as variáveis de ambiente utilizando o arquivo `.env.example` como referência.

Execute o projeto:

```bash
npm run dev
```

Para executar o backend localmente:

```bash
npm run server
```

Para gerar a versão de produção:

```bash
npm run build
```

## Objetivo

A Liat MCP é um ambiente experimental para explorar aplicações práticas de IA, integração de ferramentas, recuperação de conhecimento e orquestração de modelos de linguagem.

**Liat MCP — Conhecimento conectado.**