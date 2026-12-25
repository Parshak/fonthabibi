#!/bin/zsh
# Every wardrobe layer, one render at a time, low priority. Waits while another thread's card film runs.
cd "/Users/parshak/Desktop/Parshak Personal/Side Projects/Font Habibi 3D/scripts"
rm -f ../renders/wardrobe-done.log
one() { while pgrep -f "Blender -b -P card_" >/dev/null; do sleep 20; done; nice -n 15 ./run.sh dress "$1" "${@:2}" tag=$1 scale=.9 samples=110 crease=14; echo "$1" >> ../renders/wardrobe-done.log }
for f in silk linen velvet; do
  for t in halter boat cami; do one w-top-$t-$f item=top:$t fabric=$f; done
  for k in midi mini maxi pencil; do one w-skirt-$k-$f item=skirt:$k fabric=$f; done
done
echo ALLDONE >> ../renders/wardrobe-done.log
