# Flow PR

O Flow PR é uma ferramenta open source para organizar e apresentar as telas dos diferentes fluxos de um produto.

Ele foi criado para ajudar Product Managers a demonstrar, de forma simples e visual, o estado atual da experiência do produto — especialmente durante cerimônias de Product Review.

## Por que o Flow PR existe?

Com o crescimento de um produto, seus fluxos costumam ficar distribuídos entre arquivos de design, documentos, tickets e diferentes ambientes.

O Flow PR oferece um lugar único para:

- visualizar as telas existentes em cada fluxo;
- documentar o estado atual do produto;
- navegar pela experiência de forma estruturada;
- facilitar Product Reviews e alinhamentos com stakeholders;
- preservar um histórico visual da evolução do produto.

## Para quem é?

O projeto foi pensado principalmente para:

- Product Managers;
- Product Designers;
- desenvolvedores;
- times de produto;
- stakeholders que precisam compreender os fluxos existentes.

## Funcionalidades

- Organização de telas por fluxo;
- Navegação visual entre etapas;
- Cadastro e edição de fluxos;
- Apresentação do estado atual de um produto;

## Como funciona

O Flow PR transforma arquivos JSON em mapas visuais navegáveis. Cada mapa representa um fluxo do produto e pode combinar telas, ações, ramificações e o estágio atual de implementação de cada tela.

A aplicação não exige banco de dados ou processo de build. Sua configuração é feita principalmente em dois lugares:

- `index.html`: identifica o produto e registra os arquivos de fluxo disponíveis.
- `nodes_1.json`, `nodes_2.json` etc.: descrevem as telas e relações de cada fluxo.

As imagens utilizadas nos mapas ficam, por padrão, na pasta `telas/`.

### 1. Personalize o produto no `index.html`

Altere o título exibido na aba do navegador:
```html
<title>Nome do produto</title>
```
Altere também o nome apresentado no cabeçalho:
```html
<h1>Nome do produto</h1>
```
Depois, informe em `window.flowFiles` quais arquivos JSON devem ser carregados:
```html
<script>
  window.flowFiles = [
    'nodes_1.json',
    'nodes_2.json',
    'nodes_3.json'
  ];
</script>
```
A ordem dessa lista determina a ordem dos fluxos no seletor. O primeiro arquivo é carregado automaticamente quando a página é aberta.
Cada arquivo deve ser incluído uma única vez. Se um arquivo não estiver nessa lista, seu fluxo não aparecerá na interface.

### 2. Crie um JSON para cada fluxo

Cada arquivo nodes_*.json representa um fluxo do produto. Por exemplo:
```text
nodes_1.json → Cadastro
nodes_2.json → Login
nodes_3.json → Recuperação de senha
```html

A estrutura básica de um fluxo é:
```json
{
  "flowTitle": "Cadastro",
  "root": {
    "type": "screen",
    "title": "Página inicial",
    "step": 3,
    "image": "telas/inicio.png",
    "children": []
  }
}
```
O campo flowTitle define o nome apresentado no seletor de fluxos e no título do mapa.
O objeto root é o primeiro item do fluxo. Todos os demais itens são adicionados dentro de children, formando uma árvore.
Não é necessário criar identificadores para os itens. O Flow PR gera esses identificadores automaticamente durante o carregamento.

### 3. Adicione telas

Um item com o tipo screen representa uma tela ou estado visual do produto:
```json
{
  "type": "screen",
  "title": "Formulário de cadastro",
  "step": 2,
  "image": "telas/cadastro.png",
  "children": []
}
```

Os campos disponíveis são:
- type: use "screen" para representar uma tela.
- title: nome que será exibido no mapa.
- step: estágio atual da tela.
- image: caminho da captura de tela.
- children: próximas telas ou ações do fluxo.

O campo step aceita os seguintes valores:
| Valor | Estágio |
| --- | --- |
| `0` | Backlog |
| `1` | Design |
| `2` | Desenvolvimento |
| `3` | Produção |

Uma tela pode apresentar mais de uma imagem. Nesse caso, use uma lista:
```json
"image": [
  "telas/cadastro-vazio.png",
  "telas/cadastro-preenchido.png"
]
```
Ao selecionar uma imagem no mapa, ela é aberta em uma visualização ampliada.

### 4. Represente ações e decisões

Um item com o tipo action descreve uma interação ou decisão que conecta uma tela às próximas etapas:
```json
{
  "type": "action",
  "title": "Selecionar Criar conta",
  "icon": "icon-arrow-right",
  "children": [
    {
      "type": "screen",
      "title": "Formulário de cadastro",
      "step": 2,
      "image": "telas/cadastro.png",
      "children": []
    }
  ]
}
```
Ações normalmente não precisam dos campos image e step. O campo icon é opcional; quando não informado, o Flow PR utiliza uma seta como ícone padrão.

### 5. Organize a sequência

O campo children define o que acontece depois de cada tela ou ação.
Para uma sequência linear, adicione cada etapa como filha da anterior:
```text
Página inicial → Criar conta → Formulário → Confirmação
```

Para representar uma ramificação, adicione mais de um item ao mesmo children:
```json
"children": [
  {
    "type": "action",
    "title": "Continuar com e-mail",
    "children": []
  },
  {
    "type": "action",
    "title": "Continuar com Google",
    "children": []
  }
]
```
A ordem dos itens no array também determina a ordem em que as ramificações aparecem no mapa.

### 6. Execute o projeto

Como os arquivos JSON são carregados pelo navegador, o Flow PR deve ser executado por meio de um servidor HTTP local. Abrir o index.html diretamente como arquivo pode impedir o carregamento dos fluxos.
Utilize o servidor local de sua preferência e abra o endereço fornecido no navegador.
Na interface, é possível:
- alternar entre os fluxos cadastrados;
- expandir progressivamente cada ramificação;
- expandir ou recolher todo o mapa;
- selecionar uma imagem para visualizá-la em tamanho maior.

