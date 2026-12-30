set -e; cd "$(dirname "$0")"
export PWD; one(){ b=$1;h=$2; case $b-$h in 1-5)a=1-5;;1-*)a=1-1;;2-4)a=2-4;;2-*)a=2-1;;3-4|3-5)a=3-4;;*)a=3-1;;esac
o="out/Body $b Hook $h.mp4"; printf "file '%s'\n" "$PWD/r/hook$b-$h.mp4" "$PWD/r/body${b}a.mp4" "$PWD/r/body${b}b.mp4" > r/l$b-$h.txt
ffmpeg -v error -y -f concat -safe 0 -i r/l$b-$h.txt -i "r/Body${a%-*}-Hook${a#*-}.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$o"
echo "$b-$h $(ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,sample_aspect_ratio,nb_read_packets,r_frame_rate:format=duration,size -of csv=p=0 "$o" | tr '\n' ' ') decodefouten=$(ffmpeg -v error -i "$o" -f null - 2>&1 | wc -l)"; }
export -f one; for b in 1 2 3; do for h in 1 2 3 4 5; do echo $b $h; done; done | xargs -P4 -L1 bash -c 'one $0 $1'
