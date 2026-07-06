#!/bin/zsh

cd "$(dirname "$0")" || exit 1

PORT="${1:-8001}"
CODEX_PYTHON="/Users/gabriel/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"

if command -v python3 >/dev/null 2>&1; then
  PYTHON_BIN="$(command -v python3)"
elif [ -x "$CODEX_PYTHON" ]; then
  PYTHON_BIN="$CODEX_PYTHON"
else
  echo "Python 3 nao encontrado."
  echo "Instale o Python 3 ou rode o projeto por outro servidor local."
  read "?Pressione Enter para fechar..."
  exit 1
fi

echo "Servidor local do ProjectMap"
echo "URL: http://127.0.0.1:${PORT}/"
echo "Mantenha esta janela aberta enquanto estiver usando a pagina."
echo "Para parar o servidor, pressione Ctrl+C."
echo

"$PYTHON_BIN" -m http.server "$PORT"
