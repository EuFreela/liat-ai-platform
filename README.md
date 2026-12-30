# Liat MCP

![Liat MCP Cover](public/cover.webp)

**Conhecimento conectado.**

A Liat MCP é um experimento em Inteligência Artificial que explora a integração entre modelos de linguagem, conhecimento externo e ferramentas por meio do **Model Context Protocol (MCP)**.

O projeto investiga como assistentes de IA podem ampliar suas capacidades ao acessar informações e serviços externos de maneira estruturada.

Este experimento foi inicialmente desenvolvido e especializado nos projetos de Lameck (informação publica), mas sua arquitetura permite ser adaptada para empresas de diferentes segmentos, substituindo o contexto original pelo conhecimento específico de cada organização -nesta fase necessitaria a implementação do módulo oauth2.1 para manter a integridade das infromações de cada empresa que não se encontra neste MVP. A Liat é um exemplo dessa aplicação: uma agente de IA especialista em moda, capaz de consultar informações de uma loja, acessar catálogos, apresentar peças, imagens e sugestões de looks personalizados. Nas próximas fases, a proposta é integrar recursos de visão computacional e geração de imagens por IA, permitindo que o usuário envie uma fotografia própria e visualize produções de looks com peças disponíveis na loja. A arquitetura utiliza o MCP (Model Context Protocol) para integrar diferentes ferramentas, serviços, sistemas e bases de conhecimento, ampliando as possibilidades de aplicação e especialização do agente.

Este experimento é uma prova de conceito gratuita, com funcionalidades e recursos limitados, desenvolvida para demonstrar capacidades técnicas e explorar possibilidades de aplicação de IA, complementando o currículo e o portfólio profissional de Lameck. Pode ficar indisponível. Posso apresenta-lo em entrevista - caso o head-hunter não consiga acesso.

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