#!/bin/bash
# Planche d'images tirée d'une vidéo : scripts/planche.sh video.mp4 début fin pas sortie.jpg [colonnes] [largeur]
ffmpeg -v error -y -ss "$2" -to "$3" -i "$1" -vf "fps=1/$4,scale=${7:-480}:-2,drawtext=text='%{pts\:hms\:$2}':x=8:y=8:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.55,tile=${6:-5}x$(python3 -c "import math;print(math.ceil(math.ceil(($3-$2)/$4)/${6:-5}))"):padding=4" -frames:v 1 -q:v 3 "$5"
