# Envia scripts, gerador dos retratos e texturas para a besafe2 (scp do Windows) e traz os PNGs renderizados.
# Uso: powershell -File enviar.ps1 [-Tex <pasta das texturas>] [-Trazer <pasta local>] [-Saida saida|final]
# Fluxo completo:
#   py -3.12 texturas.py <tex>                       (texturas 2D com PIL)
#   powershell -File enviar.ps1 -Tex <tex>
#   ssh besafe2 "cd /opt/fonte-aberta/fotos; python3 baixar_ph.py /opt/fonte-aberta/assets hdri:... modelo:... textura:..."
#   ssh besafe2 "cd /opt/fonte-aberta/fotos; FA_SAIDA=/opt/fonte-aberta/fotos/final AMOSTRAS=48 ESCALA=75 sh rodar.sh lote cena1 cena2 ..."
#   powershell -File enviar.ps1 -Trazer <png> -Saida final
#   py -3.12 pos.py <png>        (WebP em public/fotos)  e  node ferramentas/fotos/manifesto.mjs
param([string]$Tex = "", [string]$Trazer = "", [string]$Saida = "final")
$scp = "C:\Windows\System32\OpenSSH\scp.exe"
$aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
& $scp -q "$aqui\lib.py" "$aqui\props.py" "$aqui\veiculos.py" "$aqui\cenas.py" "$aqui\cenas_gente.py" "$aqui\cenas_gente2.py" "$aqui\cenas_gente3.py" "$aqui\rodar.sh" "$aqui\baixar_ph.py" "$aqui\listar_ph.py" besafe2:/opt/fonte-aberta/fotos/
& $scp -q "$aqui\..\retratos\gerar.py" besafe2:/opt/fonte-aberta/fotos/retratos_gerar.py
if ($Tex -ne "") { & $scp -q -r "$Tex\*" besafe2:/opt/fonte-aberta/fotos/tex/ }
if ($Trazer -ne "") { & $scp -q "besafe2:/opt/fonte-aberta/fotos/$Saida/*.png" "$Trazer\" }
