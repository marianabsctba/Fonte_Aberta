#!/bin/sh
# Roda cenas na besafe2 em segundo plano. Uso: sh rodar.sh <lote> nome1 nome2 ...
# Fim do lote: arquivo <lote>.fim; log em <lote>.log.
cd /opt/fonte-aberta/fotos
L=$1; shift
rm -f "$L.fim"
nohup sh -c "FA_SAIDA=${FA_SAIDA:-/opt/fonte-aberta/fotos/saida} /opt/blender-4.2/blender -b --factory-startup -P cenas.py -- $* > $L.log 2>&1; echo fim > $L.fim" > /dev/null 2>&1 &
