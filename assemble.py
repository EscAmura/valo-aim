# src/game.html + vendor/three.js -> src/index.html
s=open('src/game.html').read();t=open('vendor/three.js').read();assert '</script' not in t
open('src/index.html','w').write(s.replace('<!--THREE-->','<script>/* three.js 0.187.0, MIT */\n'+t+'</script>'))
