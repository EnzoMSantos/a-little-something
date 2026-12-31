# Uma coisinha pra você

*Um mundinho feito com carinho.*

Um livrinho ilustrado para abrir no celular, em que quase tudo responde ao toque: abertura → jardim → Chinoca (a feliz) e Chimia (a brava) → portinha → confeitaria → carta. É um site estático (HTML, CSS, JavaScript e Canvas 2D), sem servidor, conta ou serviço pago.

## 1. Instalar

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo. Na pasta do projeto:

```
npm install
```

## 2. Ver no computador (e no seu celular)

```
npm run dev
```

Abra o endereço `Local` que aparece no terminal. Para ver no celular, conecte-o ao mesmo Wi-Fi e abra o endereço `Network`.
Para ir direto a uma cena durante os testes: `?scene=0` a `?scene=5` no fim do endereço (só funciona no `dev`).

## 3. Gerar a versão de produção

```
npm run build
npm run preview
```

O site pronto fica em `dist/`. Os caminhos são relativos, então funciona em qualquer subpasta. Abrir `dist/index.html` com dois cliques **não** funciona: use o `preview`.

## 4. Publicar de graça no GitHub Pages

1. Crie um repositório **público** e vazio em <https://github.com/new>, por exemplo `a-little-something` (no plano gratuito, o Pages exige repositório público).
2. No repositório, abra **Settings → Pages** e, em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Na pasta do projeto, trocando `SEU-USUARIO`:

```
git init -b main
git add .
git commit -m "A little something"
git remote add origin https://github.com/SEU-USUARIO/a-little-something.git
git push -u origin main
```

Prefere sem terminal? No GitHub Desktop: **File → Add local repository → create a repository**, depois **Publish repository** com *Keep this code private* desmarcado, e então faça o passo 2.

A publicação roda sozinha (arquivo `.github/workflows/deploy.yml`). Acompanhe na aba **Actions**. Se o primeiro envio aconteceu antes do passo 2, abra a execução que falhou e clique em **Re-run all jobs**.

## 5. O link

```
https://SEU-USUARIO.github.io/a-little-something/
```

Ele também aparece em **Settings → Pages**. Abra uma vez no seu próprio celular antes de mandar para ela.

O site pede aos buscadores que não o indexem, mas o link e o repositório são públicos: quem tiver o endereço consegue ler a carta.

## 6. Atualizar depois

Edite, e então:

```
git add .
git commit -m "ajustes"
git push
```

Em um ou dois minutos o mesmo link mostra a versão nova.

| Quero mudar… | Onde |
| --- | --- |
| Qualquer texto, inclusive a carta | `src/data/content.js` |
| Quanto tempo cada página espera antes de virar | `pace`, no mesmo arquivo |
| A música | troque `public/assets/audio/little-waltz.mp3` por outro MP3 com o mesmo nome |
| As cenas (posição das plantas, animações) | `src/scenes/` |
| As pinturas | `tools/paint/`, depois `npm run paint` |

## Como foi feito

- **Pinturas:** todas originais. `tools/paint/` é um pequeno motor de guache (cerdas, pigmento, grão de papel, lápis) que pinta cada peça em separado e salva em WebP transparente. `npm run paint -- chimia` repinta só o que tem "chimia" no nome. Precisa do Google Chrome instalado.
- **Música:** valsa original de caixinha de música, sintetizada por `tools/music/compose.mjs` (`npm run compose`). Só é baixada e tocada se ela tocar na notinha.
- **Movimento:** com "Reduzir Movimento" ligado no iPhone, as animações viram transições suaves de opacidade. Em aparelhos lentos, o site diminui partículas sozinho.
- **Fontes:** Cormorant Garamond, Lora, Parisienne e La Belle Aurore (licença SIL OFL), incluídas no site.
