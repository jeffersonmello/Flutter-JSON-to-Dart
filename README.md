# JSON2Dart

Conversor de JSON em classes Dart para projetos Flutter. O processamento acontece no navegador. Você pode editar um objeto ou uma lista de objetos, conferir o resultado ao lado e copiar o código ou baixar o arquivo `.dart`.

## Como usar

1. Abra o conversor e escolha o nome da classe raiz, como `User` ou `MeuPedido`.
2. Cole o JSON ou selecione **Carregar exemplo**. Use **Formatar** para organizar a entrada.
3. Confira o indicador de validade e ajuste as **Opções**.
4. Clique em **Gerar Dart** ou pressione **Ctrl + Enter** (**⌘ + Enter** no macOS).
5. Use **Copiar** ou **Baixar** no painel Dart. Para sair do editor ampliado, pressione **Esc**.

Veja também a [documentação](documentation.html), os [exemplos](examples.html) e as [configurações](settings.html).

## Geração das classes

- A classe raiz aparece primeiro. Objetos aninhados geram outras classes no mesmo arquivo.
- Uma lista na raiz produz o modelo de um item. A inferência considera os campos de todos os objetos da amostra.
- O gerador reconhece números, booleanos, texto, datas com hora em ISO 8601, listas e objetos. Campos sem tipo identificável usam `dynamic`.
- As classes têm campos `final`, construtor `const`, `fromJson` e `toJson`. Você pode configurar `copyWith` e os métodos `fromRawJson` e `toRawJson`, que dependem de `dart:convert`.
- Por padrão, os campos são opcionais. Ao desativar essa opção, os campos presentes e preenchidos em todas as amostras ficam obrigatórios.
- É possível ajustar o sufixo das classes, a ordem das propriedades, a indentação e as importações.

O tema e as opções ficam no `localStorage`. A entrada é preservada no `sessionStorage` da aba ao navegar entre páginas. O botão de limpar remove o conteúdo do editor.

## Desenvolvimento

O site usa HTML, CSS e JavaScript, sem etapa de compilação. Para executar localmente, sirva a raiz do projeto, por exemplo com PHP:

```sh
php -S 127.0.0.1:8080
```

Abra [localhost](http://127.0.0.1:8080/). O contador de visitas em `update_visits.php` grava em `visits.json` e precisa de permissão de escrita. O conversor também funciona em hospedagem estática, sem o contador. A [página de anúncios](advertisers.html) prepara uma proposta para copiar e enviar manualmente.

Para testar o gerador, use Node.js 18 ou superior:

```sh
node --test
```

O gerador fica em [assets/generator.js](assets/generator.js). A navegação e o tema são compartilhados em [assets/site.js](assets/site.js) e [assets/site.css](assets/site.css). Os recursos do editor e as fontes são servidos localmente.

## Licença

Código do projeto sob a [licença MIT](LICENSE). Os componentes de terceiros mantêm suas licenças originais.

- [Ace 1.43.3](assets/ace/LICENSE), distribuição `src-min-noconflict` do pacote `ace-builds`
- [DM Sans](assets/fonts/dm-sans-LICENSE.txt) e [JetBrains Mono](assets/fonts/jetbrains-mono-LICENSE.txt), fontes variáveis latinas distribuídas pelo Fontsource
