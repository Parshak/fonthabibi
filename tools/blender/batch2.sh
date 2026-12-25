#!/bin/zsh
# Round 2: the four homes from the street, then every new wardrobe layer. One render at a time, low priority.
cd "/Users/parshak/Desktop/Parshak Personal/Side Projects/Font Habibi 3D/scripts"
rm -f ../renders/batch2-done.log
wait_() { while pgrep -f "Blender -b" >/dev/null; do sleep 15; done }
for h in cottage apartment modern worker; do wait_; nice -n 15 ./run.sh homes home2-$h home=$h tag=home2-$h samples=160; echo "home2-$h" >> ../renders/batch2-done.log; done
one() { wait_; nice -n 15 ./run.sh dress "$1" "${@:2}" tag=$1 scale=.9 samples=110 crease=14; echo "$1" >> ../renders/batch2-done.log }
for f in linen silk velvet; do
  for t in tee blouse; do one w-top-$t-$f item=top:$t part=body fabric=$f; one w-slv-$t-$f item=top:$t part=sleeves fabric=$f; done
  for k in wide slim; do one w-pants-$k-$f item=pants:$k fabric=$f; done
  one w-jacket-$f item=jacket fabric=$f
  for t in halter boat cami; do one w-top-$t-$f item=top:$t fabric=$f; done
done
echo ALLDONE >> ../renders/batch2-done.log
