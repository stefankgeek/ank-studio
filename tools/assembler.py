# Reconstruit index.html à partir de src/ et data/. Usage : cd tools && python3 assembler.py
import json
rd=lambda p:open(p,encoding='utf-8').read()
S='../'
lib=rd('../data/styles-et-reglages.json');cat=rd('../data/catalogue-1300.json');inv=rd('../data/inventaire.json')
data='// ══ DONNÉES (extraites des codes sources et des listes DeepSeek) ══\nconst LIB='+lib+';\nconst CATALOG='+cat+';\nconst INVENTORY='+inv+';\n'
js='\n'.join([rd(S+'src/10_config.js'),data]+[rd(S+'src/'+f) for f in ['11_core_reused.js','12_core_extra.js','30_common_modes.js','40_mode_jt.js','41_mode_film.js','42_mode_photo.js','43_mode_manga.js','44_labo_catalog.js','90_init.js']])
js=js.replace('</script','<\\/script')
html='<!DOCTYPE html>\n<html lang="fr">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Studio Agnes Intégral</title>\n<style>\n'+rd(S+'src/00_base.css')+'\n'+rd(S+'src/02_extra.css')+'\n</style>\n</head>\n<body>\n'+rd(S+'src/01_shell.html')+'\n<script>\n'+js+'\n</script>\n</body>\n</html>\n'
open(S+'index.html','w',encoding='utf-8').write(html)

print(len(html))
