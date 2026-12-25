#!/bin/zsh
# The four listing homes at full quality, after the wardrobe batch, one render at a time.
cd "/Users/parshak/Desktop/Parshak Personal/Side Projects/Font Habibi 3D/scripts"
while ! grep -q ALLDONE ../renders/wardrobe-done.log 2>/dev/null; do sleep 15; done
for h in cottage apartment modern worker; do
  while pgrep -f "Blender -b -P card_" >/dev/null; do sleep 20; done
  nice -n 15 ./run.sh homes home-$h home=$h tag=home-$h samples=160
done
echo ALLDONE > ../renders/homes-done.log
