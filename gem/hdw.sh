G=/home/user/gen;C=.054,.081,.932,.919;CP=.041,.081,.959,.919;WB=.07,.22,.89,.80;WP=.07,.22,.90,.80
r(){ python3 render_w.py $1 $2 $3 $4 $5 $6 flyw/$1_$7.mp4 $8 $9 2>&1 | tail -1; }
r er2 low 462,304,681,499 $C $G/er2_floor_low.png 90 low
r er2 mid 426,190,693,365 $C $G/er2_floor_v1_c.png 90 mid
r er2 top 413,151,717,316 $C $G/er2_floor_v1_c.png 90 floor
r er2 ph 413,146,705,304 $CP $G/er2_floor_ph_c.png 90 ph
r er1 low 506,192,662,350 $C $G/er1_floor_low.png 55 low 108 1000
r er1 mid 506,119,662,289 $C $G/er1_floor_c.png 55 mid 108 1000
r er1 top 511,107,669,229 $C $G/er1_floor_c.png 55 floor 108 1000
r er1 ph 499,112,657,224 $CP $G/er1_floor_ph_c.png 55 ph 108 1000
r west low 457,433,759,579 $WB $G/west_floor_low.png 134 low
r west mid 438,389,783,482 $WB $G/west_floor.png 134 mid
r west top 433,311,790,385 $WB $G/west_floor.png 134 floor
r west ph 438,226,766,311 $WP $G/west_floor_phc.png 134 ph
echo ALLDONE
