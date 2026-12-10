# Prime Look — tema para Jellyfin

Tema inspirado no visual do Prime Video (fundo `#00050d`, destaque `#1a98ff`, cantos de 8 px, menu de 60 px)
e um banner de sugestões na home. Só estilo e comportamento: não usa logos, fontes nem imagens da Amazon.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `theme.css` | Tema completo + estilos do banner. Funciona sozinho, sem plugin |
| `banner.js` | Banner de sugestões na home (precisa de um plugin que injete JS) |
| `preview.html` | Simulação da home para ver o visual (abra no navegador) |

## Instalar em qualquer servidor
1. Suba esta pasta num repositório **público** do GitHub (ex.: `jellyfin-prime-theme`).
2. **Tema:** Dashboard → Geral → CSS personalizado:
   ```css
   @import url("https://cdn.jsdelivr.net/gh/SEU_USUARIO/jellyfin-prime-theme@main/theme.css");
   ```
3. **Banner (opcional):** no plugin de JS que você usa (JellyFrame, JavaScript Injector...), carregue
   `https://cdn.jsdelivr.net/gh/SEU_USUARIO/jellyfin-prime-theme@main/banner.js`
   ou cole o conteúdo do arquivo.
4. Recarregue com `Ctrl+Shift+R`.

Sem acesso à internet no servidor? Cole o conteúdo de `theme.css` direto no campo de CSS personalizado.

## Migrar de servidor
Instale o plugin de JS e repita os passos 2 e 3. Nada mais.

## Ajustes rápidos
- **Cores e raio:** bloco `:root` no topo de `theme.css`.
- **Origem das sugestões, quantidade, tempo:** objeto `CONFIG` no topo de `banner.js`
  (`source`: `random`, `latest` ou `rated`).
- **Espaço no topo da home:** se sobrar ou faltar espaço sob o menu, ajuste `margin` em `.pv-hero`.
- **Travar versão:** troque `@main` por uma tag (`@v1.0`). O jsDelivr guarda cache de ~12 h em `@main`.

## O que o `banner.js` faz
- Banner de destaque na home: título/logo, nota, ano, gêneros, sinopse, **Assista agora**,
  **+** (favoritar no Jellyfin) e **i** (detalhes).
- **Menu flutuante ao rolar** (barra arredondada, como no Prime). Esse efeito também vem do `banner.js`:
  só com o `theme.css` o menu fica transparente, sem flutuar.

## Limitações
- Só o web client (navegador e apps que usam a interface web). Apps nativos não mostram tema nem banner.
- Os cards seguem o formato do Jellyfin (pôster vertical nas fileiras de filmes e séries). O Prime usa
  cartões 16:9 em tudo, o que o Jellyfin não permite só com CSS.
- Selos dos cards ("Vencedor do prêmio", "Em alta"), "Veja mais" e as abas Episódios/Relacionados do Prime
  não existem no Jellyfin e não foram recriados.
- Os seletores dependem do HTML do `jellyfin-web`: revise após atualizações maiores do Jellyfin.
- "Assistir" abre a página do item (onde está o botão de reproduzir).
- Valores marcados `(estimado)` em `theme.css` não foram medidos no Prime Video.
- Player e alguns detalhes são melhor esforço e precisam ser conferidos no seu servidor.
