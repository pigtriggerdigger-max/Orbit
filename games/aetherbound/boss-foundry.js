import {sculptFrontier} from './frontier-showpieces.js';
import {installSignatures} from './guardian-phase-signatures.js';
import {buildShowcase} from './showcase-assemblies.js';
import {sculptEffigies} from './legendary-effigies.js';
import {dressTheRest} from './dread-vestments.js';
import { inlays } from './boss-inlays.js';
import {addBossReliefs} from './boss-reliefs.js';
// Original, layered line art. Coordinates are in a 320 x 270 plate, planted at (160,253).
// Sightlines stay clear: baked textures only, no post-processing and no gameplay mutations.
const root=[160,253], padx=48,pady=42, box=[416,354];
const brass=['#34271d','#735034','#b98754','#e4bf87'];
const bronze=['#24322c','#38584d','#719481','#ccd0a6'];
const bone=['#282c2a','#666359','#a19376','#e4d0a2'];
const steel=['#1b262d','#374953','#668189','#b9cbc0'];
const clay=['#302323','#623a32','#96573b','#dca477'];
const dusk=['#25212c','#4b3a52','#80637e','#c6adbd'];
const cloth=['#22252b','#3a4148','#646668','#ae9f81'];
const ink='#121b1c';
const P=(material,shape,seams='',engrave='',light='')=>({material,shape,seams,engrave,light});
const L=(x,y,flex,...plates)=>({joint:[x,y],flex,plates});
const art={
 sluice:{scale:.58, accent:'#f0c27f',layers:[
  L(161,151,-.26,P(cloth,'M113 107Q147 92 186 115L211 179 204 232 212 245 186 252 162 232 146 253 108 253 113 218 101 177Z','M125 139l-5 57 7 44m53-100 11 55-6 37','M105 225l24 10m55-1 23-11')),
  L(170,131,1.12,P(brass,'M177 151L236 85 228 67 235 54 253 51 281 67 287 81 275 99 256 100 246 93 188 164Z','M239 58l19 5 20 15-9 14-19-3-17-11m15 19-64 62','M249 63l-7 13m17-9-7 15m17-9-8 14 M196 139l10 7m-5-12 11 7m-5-13 10 7')),
  L(160,151,.12,P(bronze,'M118 115L138 96 172 96 188 109 199 135 190 153 178 171 181 201 163 218 140 205 136 176 117 159 100 144 102 128Z','M107 132l16-12 14 8 36 0 18-12m-68 24 19 17h28l16-19m-46 29 12 14 20-4m-24 13 11 10 14-5','M110 141l10-7m61 11 10-12m-45 29 11 8 11-9')),
  L(156,102,.16,P(steel,'M124 94L127 67 145 49 166 53 181 71 184 94 174 110 147 116 131 107Z','M129 77l17-13 20 2 12 15-13 19-21 2-14-12','M137 73l4 9m24-10-2 9M148 103l14-2','M135 83l13-3m10 0 14 2')),
  L(116,145,-.54,P(brass,'M111 132L125 145 123 167 103 185 107 196 94 204 81 189 86 168Z','M94 184l15-10 9-19m-28 32 7 6','M88 166c-22 3-28 24-18 42m5 5c-5 13 12 27 24 17m4-8q9-8 1-23','M67 205l8 8m22 9 7-8'))
 ]},
 bell:{scale:.65,accent:'#e9bc8e',layers:[
  L(160,96,-.23,P(cloth,'M114 64Q153 35 197 64L210 121 225 162 248 212 231 250 209 231 178 252 158 235 131 254 116 234 82 247 67 225 92 186 97 126Z','M107 91l-1 59-22 72m46-133-11 60-3 74m64-134 18 57 12 75m-61-79-6 76','M81 228l33-11m16 14 20-12m16 8 34-12m16 13 23-16')),
  L(159,77,1.06,P(brass,'M152 55L173 55 175 77 168 83 168 181 180 196 178 213 166 225 152 223 143 210 144 199 154 181 154 83 147 76Z','M157 83v99m-5 19 14-7 9 8-4 13-12 4','M162 164v-66m-12 109 9 6')),
  L(159,83,.38,P(bronze,'M117 86Q160 56 205 85L211 128Q214 149 224 166L238 181 232 197Q158 214 86 195L79 184 96 167Q110 137 111 110Z','M105 162q57 18 110 0m-117 9q62 19 126 0m-134 14q70 15 140 0M133 109l-7 46m37-52-1 58m28-53 10 49','M120 96q40-17 76 0m-78 53 13 4m12 3 15 2m16-2 13-2m10-4 12-5','M156 126l6-8 6 8-6 8z')),
  L(160,66,.14,P(bone,'M139 38L151 30 168 31 183 43 190 64 182 85 164 96 146 86 132 67Z','M138 53l15-9h17l14 11m-40 18 15 6 17-7m-19 6 4 9','M144 47l8-6m20 3 8 7','M140 61l13 2m16 0 13-3'))
 ]},
 ferryman:{scale:.64,accent:'#ace3ce',layers:[
  L(161,172,-.49,P(bronze,'M43 226Q80 228 121 216Q191 216 231 210L273 191Q250 235 230 241L92 252Q63 246 43 226Z','M55 235q82 17 177-3l23-21m-155 33 21-15m69 9 23-13','M78 239q67 6 136-3m13-8 15-6')),
  L(166,116,-.31,P(cloth,'M155 81Q193 75 209 127Q219 169 250 186L226 188 201 175 219 210 194 203 170 181 155 222 131 229 106 225 132 192 136 147 112 153 125 112Z','M158 97l-7 46-20 51m62-93 2 49 22 34m-49-59 5 41-14 37','M137 212l-13 7m63-35 19 13')),
  L(154,107,.15,P(bone,'M125 89Q124 63 143 47L165 45 180 57 194 80 177 93 170 113 155 124 139 115 143 97Z','M137 81l14-20 16 3 10 17-10 14-13 5m-8 7 12 9 12-8','M142 66l5-7m20-1 8 5','M145 82l10-5m5 1 10 2')),
  L(147,134,1.03,P(bronze,'M61 234L206 75 206 61 227 33 259 23 246 50 226 67 216 80 73 242Z','M218 66l30-33m-20 22 17-6m-73 64-99 117','M76 222l11 3m0-15 8 4m3-16 9 5m52-64 8 2m2-14 9 4','M231 45l13-11'))
 ]},
 kiln:{scale:.74,accent:'#ffad69',layers:[
  L(161,152,-.14,P(clay,'M121 104L132 69 131 33 145 28 150 66 170 65 173 13 187 10 191 68 203 92 231 113 241 159 216 198 106 199 78 162 83 117Z','M143 43l-7 3m47-24-8 2m-64 69 30-9 37 1 31 12','M182 28l1 30m-46-16 4 21')),
  L(115,165,-.62,P(steel,'M82 121L109 117 129 155 125 173 108 198 102 221 116 235 112 248 72 253 61 245 67 228 78 217 79 183 58 164 66 136Z','M68 149l23-12 13 12-8 22-17 4m17 16-9 33 12 12m-27 7 31-5','M75 145l10-4m-7 83 10 5')),
  L(205,165,.61,P(steel,'M235 116L208 118 189 154 197 178 211 196 217 221 201 238 210 250 248 252 259 243 251 225 243 215 241 183 260 160 251 131Z','M251 149l-23-13-15 16 12 18 17 4m-17 16 8 33-12 14m27 5-32-5','M244 145l-12-5m9 86-10 5')),
  L(163,152,.10,P(brass,'M105 128L126 101 156 90 185 99 208 117 219 164 204 188 174 205 141 204 116 188 101 158Z','M111 153l22-36 24-8 29 12 23 32-18 30-33 9-27-11z M126 149l18-20 30-1 18 19-7 27-27 10-23-10z','M123 180l8-7m63 7-8-7m-71-29 8 5m78-5-8 5m-36 45v-8','M142 151l34-2m-34 8 34-2m-27 9 21-2'))
 ]},
 crown:{scale:.62,accent:'#c1e6da',layers:[
  L(159,143,-.53,P(dusk,'M125 91L166 66 189 93 205 125 228 165 272 170 241 191 263 204 227 205 242 238 205 227 181 250 164 227 130 248 135 218 92 238 103 188 90 169 103 135Z','M120 127l-17 61m34-35-15 73m72-93 18 44 28 11m-66-25 11 57','M113 215l21-15m55 27 15-15m18-15 22-3')),
  L(180,139,.98,P(steel,'M181 147L215 110 252 48 282 22 277 59 225 123 199 155 209 163 202 171 190 162 175 180 165 173 179 154Z','M268 34l-14 25-41 56-22 29m87-101-19 25','M193 145l11-4m0 8-13 6','M274 31l-17 29')),
  L(155,143,.14,P(bronze,'M121 108L141 90 173 93 197 108 189 130 177 146 182 173 164 197 143 183 135 151 112 143 99 130Z','M105 129l20-13 18 19 34-4 15-18m-45 23 13 23 14-25m-26 33 13 15 14-20','M137 127l-13 11m57-12 5-10m-29 42 6 8')),
  L(159,92,.24,P(bone,'M124 77L123 46 134 51 138 20 151 45 161 21 169 43 188 29 182 61 193 75 182 94 165 104 147 99Z','M130 65l15-8 18-4 18 9m-38 19 17 10 21-12m-23 12 5 8','M132 62l8-19m20 7 2-17m7 18 12-13','M138 74l15-3m14-2 13 3'))
 ]},
 standard:{scale:.64,accent:'#f5b782',layers:[
  L(203,96,-.47,P(clay,'M201 35Q236 22 273 57L302 51 289 67 309 80 289 83 298 105Q250 106 212 81L210 231 205 250 199 250Z','M212 43q35-8 64 19m-62 8q34 16 68 14','M221 57q24-6 51 17m-43-28 22 11','M240 60l11 12 13-4-7 12-8-2Z')),
  L(155,148,-.29,P(cloth,'M117 107L163 103 197 143 203 207 215 248 181 249 168 220 154 252 121 253 113 237 96 249 106 184Z','M120 159l11 44-10 41m56-89 3 46 18 39','M112 235l12-6m64-3 10 8')),
  L(145,145,.25,P(brass,'M107 126L112 102 131 94 148 105 171 98 195 112 199 133 183 148 175 170 181 191 157 215 131 202 121 177 123 158 103 148 91 140Z','M96 137l22-23 11 8m42-12 11 12-14 18m-42 4 20 13 30-14m-42 26 17 10 20-9m-36 15 20 12 18-10','M103 139l11 2m71-20 7 5m-49 14 7 7m12 29 6-3')),
  L(149,95,.22,P(steel,'M118 80L131 59 140 48 160 48 176 59 184 78 177 96 155 110 134 104Z','M125 79h27l21-10m-41 22 20 6 22-12m-16-31 8 13','M136 63l13-8m-7 44h13','M131 77l21 2')),
  L(122,152,1.01,P(brass,'M105 141L74 135 48 109 40 77 47 62 59 97 84 124 110 131 114 145Z','M53 98l27 32 24 6','M58 101l16 17'))
 ]},
 slag:{scale:.66,accent:'#ffb675',layers:[
  L(110,142,-1.04,P(clay,'M125 132Q80 127 48 145L27 120 17 94 19 137 34 161 55 173 91 164 125 154Z','M29 128l20 26 41-9 24-1','M45 158l11-4m12-1 14-5')),
  L(121,174,-.44,P(steel,'M85 154L112 142 143 163 135 185 109 201 93 225 99 237 89 248 62 249 56 242 70 221 81 195 75 177Z','M78 177l24-12 23 12-22 19-23 29m-13 16 21-3','M83 184l10 1m-9 44 8-4')),
  L(200,166,.63,P(steel,'M181 136L215 126 240 139 235 169 211 187 212 211 237 232 230 248 199 252 190 243 184 225 174 195 167 167Z','M182 155l23-14 22 3-14 22-22 16m4 6 1 23 20 24m-16 8 25-6','M194 161l9-7m-9 45 9 5')),
  L(161,148,.10,P(clay,'M76 161Q76 126 100 111L115 89 137 105 155 83 171 98 194 84 203 103 222 93 238 116 232 150 217 172 193 175 174 162 151 181 105 185 86 175Z','M87 149l26-23 12-21m-17 69 20-37 30-31m-10 61 24-41 26-19m-19 49 27-32 18-9','M110 132l12-7m11 25 15-10m8-6 19-14m11 22 15-9m-104 26 13-11','M115 157l10-13-1-12m27 21 10-14 9-3m25 14 11-9 2-9')),
  L(229,137,.42,P(brass,'M223 111L230 89 249 112 264 113 280 131 304 141 307 155 293 161 267 155 253 161 235 148 218 134Z','M228 122l26-4 17 20 23 6m-61-8 16 12 17 0','M268 136l8 9m14 4 8 3','M250 130l12 5')),
  L(243,152,-1.08,P(clay,'M237 147L260 151 284 159 299 157 301 167 282 181 259 176 242 164Z','M250 157l13 11 19 4 14-9','M264 154l5 10 4-7m10 3 3 8 6-8','M264 156l4 7m15-4 3 7'))
 ]},
 keeper:{scale:.62,accent:'#ffca8e',layers:[
  L(158,139,-.48,P(cloth,'M127 74Q155 65 185 84L205 128 197 166 220 230 206 243 182 236 169 254 147 237 124 254 100 248 115 205 100 178 108 133Z','M126 106l-8 63 11 23-13 41m32-126-6 58 13 38-9 32m38-122-9 47 18 64','M109 239l18-12m21 9 12-12m27 8 9-10')),
  L(180,111,.77,P(brass,'M174 108L190 107 206 128 219 136 218 150 200 143 190 135 179 139Z M216 142h5v29h-5Z M211 173h5l-9 20m15-20h5l8 20','M195 126l10 10m9 49 7-17 8 17','M201 139l7 1')),
  L(220,145,1.25,P(clay,'M193 187L247 187 241 207 228 222 211 221 200 211Z','M196 192h48m-43 10 8 12 10 1 3-19m3 20 10-9 4-13','M208 202l6 3m14-4 8-4','M206 188q-7-15 5-24-1 7 7 9 8-13 5-26 16 13 11 37Z')),
  L(154,115,.08,P(brass,'M119 103L137 83 160 82 181 92 195 111 179 123 173 142 154 164 135 152 129 129Z','M128 105l12 10 30 1 13-15m-45 30 16 18 16-19','M132 108l8-11m17 33 4-8','M148 133l7 8 6-9')),
  L(156,87,.25,P(bone,'M128 82L129 60 145 37 156 26 176 45 186 66 178 91 163 108 145 103Z','M133 79l11-20 13-12 16 13 7 21-14 15-13 2z','M137 59l13-17m17 6 9 13m-25 30 10 3','M144 75l10 1m7-1 8-3'))
 ]},
 oath:{scale:.63,accent:'#c0e3da',layers:[
  L(160,153,-.58,P(cloth,'M123 102L164 94 199 118 209 141 205 166 236 195 217 201 229 233 196 221 184 251 164 235 150 253 130 235 101 252 106 215 89 222 112 188 105 150Z','M131 142l-10 54 4 34m60-98 10 59 18 19m-52-53 12 37 5 38','M113 226l10-11m64-1 12-6')),
  L(182,136,.9,P(steel,'M177 164L195 148 186 140 195 132 204 139 239 100 251 96 248 111 215 147 225 157 217 165 204 155 188 173Z M248 90l6-18 25-20-9 24-14 13Z M280 47l10-19-3 15Z','M210 140l32-34m18-26 9-15','M200 143l7 7','M249 90l8-4m19-37 6-4')),
  L(157,139,.13,P(steel,'M123 113L131 91 157 92 178 104 199 105 202 124 184 146 177 164 183 183 164 204 139 196 130 176 133 157 114 152 95 135 99 115Z','M104 120l12 24 20-6m45-22 9 2-13 21m-43 6 23 18 22-14m-36 29 13 12 16-13','M108 126l12 4m65-5 7-6m-21 52-10 8-6-4','M137 147l10 5m13 6 13-8')),
  L(152,91,.3,P(bronze,'M124 77L126 55 139 42 155 41 166 23 170 49 182 62 181 83 173 103 154 111 136 101Z','M131 61l25-11 15 15-7 13 6 14-15 9-16-6m20-44-5 14 4 13-7 10 3 14','M136 59l8-5m24 11 5 6','M133 77l14-5m13 1 13 3'))
 ]},
 reed:{scale:.58,accent:'#c7e1aa',layers:[
  L(155,127,-.38,P(bronze,'M110 113L127 84 159 79 190 98 200 132 193 164 217 226 201 249 180 235 163 253 144 240 122 254 100 242 100 217 121 163Z','M121 122l13 32-8 63m66-100-16 47 10 67m-34-104 10 45-15 56','M119 233l13-8m32 11 10-13m20 12 12-9')),
  L(170,135,.71,P(brass,'M170 137L209 94 213 47 222 30 227 33 226 90 232 96 229 127 218 140 211 217 207 249 198 249 207 156 191 156Z M227 82l12-26 18-15-10 27-17 25 M213 76l-12-21-14-10 10 26 13 14','M211 132l12-20 1-14m-10 49-8 77','M219 38l-4 36m20-9 15-15','M221 91l3 9m-13 17 8-6')),
  L(152,102,.20,P(bone,'M116 77L127 64 132 44 147 52 161 31 167 52 188 47 186 70 200 83 189 97 170 107 156 127 145 109 124 101Z','M129 76l19-11 17 2 21 12-16 9-14 22-15-19z','M132 85l11 5m28 0 12-6m-28 14 2 12','M136 81l13 1m14 0 13-2'))
 ]},
 cinder:{scale:.58,accent:'#ffd091',layers:[
  L(117,186,-.63,P(steel,'M90 165L122 157 145 168 129 193 111 207 106 242 94 253 74 253 69 244 89 222 92 193 79 179Z','M91 177l25-9 15 8-22 22-5 30m-22 18 17-5','M97 180l11-7m-1 31-7 14')),
  L(198,192,.62,P(steel,'M173 173L197 160 225 168 230 188 217 211 216 228 233 245 228 253 196 253 186 241 189 224 181 212 173 190Z','M182 184l15-13 21 5-7 16-15 17m2 16 5 13 17 7','M200 176l9 1m-13 22 7-4')),
  L(155,174,.18,P(clay,'M40 192L49 171 63 161 65 143 85 137 109 120 142 119 159 108 186 114 209 123 228 138 237 160 227 183 202 198 178 190 158 207 131 195 109 202 82 188 58 197Z','M58 188l20-17 8-22m-1 36 22-26 13-26m7 54 23-31 14-35m-9 68 20-34 20-24m-10 50 26-25 15-3','M97 152l10-16m29 23 13-20m20 12 15-21m14 51 13-15','M95 170l10-13m28 18 12-15m29 14 12-14')),
  L(214,165,.57,P(brass,'M207 146L207 128 222 119Q187 103 197 72L214 56 212 76Q207 93 228 100L239 104Q264 87 252 69L272 75Q289 112 252 131L270 145 284 170 279 187 255 199 232 185 223 167Z','M207 75q-7 17 10 29l14 5m41-21q8 17-19 34m-22 31 7-14 19 10 14 21-11 17-13-5','M214 94l-3 6m50 4 10 1m-31 48 13 7m12 17 10 2','M240 156l10 7'))
 ]},
 bailiff:{scale:.60,accent:'#b9d7c5',layers:[
  L(160,151,-.39,P(bronze,'M112 109L140 88 178 91 206 112 219 166 209 196 226 237 209 253 188 239 170 250 157 229 133 254 113 247 91 251 107 217 105 178 91 145Z','M119 130l11 31-12 56m68-76 10 33 1 61m-44-94 11 47-19 44','M107 238l14-6m42 3 9-15m22 16 14-6')),
  L(185,138,.82,P(bronze,'M187 155L212 133 229 108 220 81 232 74 244 95 253 57 268 56 259 94 278 83 284 95 262 113 242 113 220 152 186 175Z','M234 90l8 17 14-1 19-15m-18-25-7 34m-34 48-23 17','M231 111l-12 20m9-9-9 21','M248 99l9 4')),
  L(157,148,.16,P(brass,'M110 111L127 88 150 86 176 93 203 92 216 112 205 133 185 144 175 167 182 188 155 207 132 196 132 169 121 147 104 141 91 128Z','M98 125l21-14 26 20 28-9 27-20m-67 37 24 18 25-16m-43 29 13 19 19-11','M116 126l9 10m67-19 10-9m-55 50 10 6','M145 177l8 8 8-8')),
  L(152,99,.27,P(steel,'M120 85L120 49 133 56 142 40 148 19 159 46 170 34 173 55 189 63 190 79 174 100 171 111 150 123 133 113Z','M127 77l16-16 16 3 22 13-12 11-12 25-16-7-3-17z','M133 70l10-14m19 10 9-10m-28 42 10 9','M134 83l14-5m13 2 13-4'))
 ]}
};
addBossReliefs(art,{L,P,brass,bronze,bone,steel,clay,dusk,cloth});
for(const [id,details] of Object.entries(inlays))for(const [index,rivets,scroll] of details){
 const plate=art[id].layers[index];plate.rivets=rivets;plate.scroll=scroll;
}
const palette=sculptEffigies(art,{L,P});
dressTheRest(art,{L,P},palette);
buildShowcase(art,P);
installSignatures(art,{P,L},palette);
sculptFrontier(art,{P,L},palette);
const aspect={sluice:[.99,1],bell:[1.02,1],ferryman:[1.04,1],kiln:[1.07,.89],crown:[1,1],standard:[1,1],slag:[1,.91],keeper:[1,1],oath:[1,1],reed:[1,.83],cinder:[1,.83],bailiff:[1,.83]};
const unique=(p)=>p.shape;
const unit=t=>Math.max(0,Math.min(1,t));
const smooth=(a,b,t)=>{const x=unit((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10);};
function inset(c,path,color){
 c.save();c.clip(path);c.lineWidth=.68;
 c.strokeStyle=color[0]+'69';
 for(let k=-70;k<400;k+=6){c.beginPath();c.moveTo(k,257);c.lineTo(k+116,24);c.stroke();}
 c.strokeStyle=color[3]+'35';
 for(let k=-30;k<360;k+=12){c.beginPath();c.moveTo(k,260);c.lineTo(k-75,42);c.stroke();}
 c.restore();
}
function render(c,layer,a,phase){
 c.save();if(layer.mat)c.transform(...layer.mat);
 c.lineJoin=c.lineCap='round';
 const materialMask=new Path2D();
 for(const part of layer.plates){
  const g=layer.mat?c.createLinearGradient(-16,-26,46,47):c.createLinearGradient(87,42,236,244),m=part.material,d=new Path2D(unique(part));materialMask.addPath(d);
  for(const [s,v] of [[0,m[3]],[.20,m[2]],[.44,m[1]],[.76,m[0]],[1,m[1]]])g.addColorStop(s,v);
  c.fillStyle=g;c.fill(d);
  if(layer.mat){
   c.save();c.clip(d);c.lineWidth=.48;
   for(let k=-40;k<104;k+=3.6){c.strokeStyle=k%2>.5?m[0]+'76':m[3]+'3e';c.beginPath();c.moveTo(k-30,74);c.lineTo(k+26,-92);c.stroke();}
   c.restore();
  }else inset(c,d,m);
  c.strokeStyle=ink;c.lineWidth=layer.kit?1.7:2.65;c.stroke(d);
  c.save();c.clip(d);c.translate(1,-1.5);c.strokeStyle=m[3]+'a3';c.lineWidth=2.4;c.stroke(d);c.translate(-2.5,3.5);c.strokeStyle=m[0]+'c8';c.lineWidth=2.6;c.stroke(d);c.restore();
  if(part.seams){
   const seam=new Path2D(part.seams);
   c.save();c.clip(d);c.translate(.45,.95);c.strokeStyle=m[3]+'73';c.lineWidth=2;c.stroke(seam);c.restore();
   c.strokeStyle=m[0];c.lineWidth=2.4;c.stroke(seam);
  }
  if(part.engrave){c.strokeStyle=m[3]+'c7';c.lineWidth=1.4;c.stroke(new Path2D(part.engrave));}
  if(part.light){
   c.strokeStyle=phase?a.accent:part.material[0]==='#0e1016'?part.material[3]:m[3];c.lineWidth=phase?3.1:2.35;c.stroke(new Path2D(part.light));
  }
 }
 if(layer.scroll){
  c.save();c.clip(materialMask);
  const line=new Path2D(layer.scroll);
  c.strokeStyle='#182025a8';c.lineWidth=2.2;c.stroke(line);
  c.translate(.35,-.55);c.strokeStyle='#e9c49a90';c.lineWidth=1.1;c.stroke(line);
  c.restore();
 }
 if(layer.rivets){
  c.save();c.clip(materialMask);
  for(const [x,y,r] of layer.rivets){
   c.beginPath();c.arc(x,y,r+.9,0,Math.PI*2);c.fillStyle='#111d20ad';c.fill();
   c.beginPath();c.arc(x-.48,y-.65,r*.66,0,Math.PI*2);c.fillStyle='#dbc19cc7';c.fill();
   c.beginPath();c.moveTo(x-.5,y+.58);c.lineTo(x+r*.8,y-.38);c.strokeStyle='#55483e';c.lineWidth=.8;c.stroke();
  }
  c.restore();
 }
 c.restore();
}
const bounds=new Map();
function bake(scene,id,layer,i,variant){
 const stamp=id+'-'+i,key='boss-foundry-'+stamp+'-'+variant;
 let rect=bounds.get(stamp);
 if(!scene.textures.exists(key)){
  const source=document.createElement('canvas');[source.width,source.height]=box;
  const ctx=source.getContext('2d',{willReadFrequently:true});ctx.translate(padx,pady);render(ctx,layer,art[id],variant);
  if(!rect){
   const px=ctx.getImageData(0,0,...box).data,[width,height]=box;
   let x0=width-1,y0=height-1,x1=0,y1=0;
   for(let j=0;j<height;j++)for(let k=0;k<width;k++)if(px[(j*width+k)*4+3]){
    if(k<x0)x0=k;if(k>x1)x1=k;if(j<y0)y0=j;if(j>y1)y1=j;
   }
   x0=Math.max(0,x0-5);y0=Math.max(0,y0-5);x1=Math.min(width-1,x1+5);y1=Math.min(height-1,y1+5);
   rect=[x0,y0,x1-x0+1,y1-y0+1];bounds.set(stamp,rect);
  }
  const [x,y,w,h]=rect,t=scene.textures.createCanvas(key,w,h);t.context.drawImage(source,x,y,w,h,0,0,w,h);t.refresh();
 }
 const [x,y,w,h]=rect;return {key,rect:[x-padx,y-pady,w,h]};
}
export function installFoundryBoss(scene,boss){
 const id=boss.spec.tier==='regular'?boss.spec.art:boss.spec.kind,a=art[id];
 if(!a)return false;
 const sprites=a.layers.map((item,i)=>{
  const keys=[bake(scene,id,item,i,0),...item.plates.some(p=>p.light)?[bake(scene,id,item,i,1)]:[]];
  const [x,y,w,h]=keys[0].rect;
  const o=scene.add.image(0,0,keys[0].key).setName("guardian-joint-"+id+"-"+i).setDepth(7.11+i*.99/a.layers.length).setOrigin((item.joint[0]-x)/w,(item.joint[1]-y)/h).setVisible(false);
  const blend=keys.length>1?scene.add.image(0,0,keys[1].key).setDepth(o.depth+.008)
     .setOrigin(o.originX,o.originY).setVisible(false):null;
  return {item,o,keys,blend};
 });
 for(const o of Object.values(boss.actor.parts))o.setVisible(false);
 boss.actor.draw=function({x,y,facing=1,time=0,wind=0,strike=0,flinch=0,entrance=1,phase=1,dead=0,state,action,phaseReveal=1}){
  const motion=!!time, sign=facing<0?-1:1, [mx,my]=aspect[id],sc=a.scale, dxScale=sc*mx*sign,dyScale=sc*my;
  const ripple=motion?Math.sin(time*.0032):0, shift=dead*dead*(motion?1:0);
  const angle=sign*((strike*.047-wind*.062)+shift*.24), cos=Math.cos(angle),sin=Math.sin(angle);
  const opacity=(1-dead*.95)*Math.min(1,entrance+.24), expose=state==='transition'?Math.sin(phaseReveal*Math.PI):0;
  const hover=id==='ferryman'||id==='crown'?ripple*5:0;
  const base=y+(motion?-hover-(1-entrance)*(id==='bell'?55:id==='kiln'?30:35)+wind*(id==='slag'?12:3):0);
  const raw=phase<2?0:state==='transition'?unit(phaseReveal):1;
  const temper=smooth(.24,.86,raw);
  for(const {item,o,keys,blend} of sprites){
   const f=item.flex,[px,py]=item.joint,[hx,hy]=item.hinge??[0,0];
   const delay=.035+Math.abs(px-root[0])*.00076+(py>175?.035:0);
   const reveal=item.fracture?smooth(delay+.12,.88+delay*.35,raw):item.firstOnly?1-smooth(.08+delay,.68+delay,raw):1;
   if(reveal<.002){if(o.visible)o.setVisible(false);if(blend?.visible)blend.setVisible(false);continue;}
   const phaseOpen=motion?smooth(delay,.935+delay*.18,raw):raw;

   const drive=item.hinge?Math.min(1,phaseOpen*.93+wind*.18+strike*.12):0;
   const ease=drive*drive*(3-2*drive);
   const articulation=item.kit&&motion?Math.sin(time*.0026+px*.052+py*.024)*.052:0;
   const xx=(px-root[0]+hx*ease)*dxScale+(shift*f*38+(item.fracture?(1-reveal)*f*22:0))*sign, yy=(py-root[1]+hy*ease)*dyScale+shift*(Math.abs(f)*29+4);
   const swing=id==='bell'&&Math.abs(f)>1?.46:id==='slag'?.39:id==='keeper'&&f>.66?.42:.29;
   const drag=id==='ferryman'&&f<-.9?.058:id==='standard'&&f<-.4?.052:.027;
   const role=item.kit;
   const isToll=id==='bell'&&/toll|bell|prayer/.test(action??'');
   const isSurge=id==='ferryman'&&/flood|ferry|sweep/.test(action??'');
   const isForge=(id==='kiln'||id==='slag')&&/vent|stomp|rush/.test(action??'');
   const isCrown=(id==='crown'||id==='oath')&&/blink|cleave|sword/.test(action??'');
   const echo=isToll&&(role==='shackle'||role==='wick')?(strike*.32-wind*.28)*f
    :isSurge&&role==='fin'?(strike*.24-wind*.12)*f
    :isForge&&(role==='jet'||role==='valve'||role==='cinder')?(strike*.27-wind*.15)*f
    :isCrown&&(role==='blade'||role==='prism')?(strike*.31-wind*.15)*f:0;
   const pose=echo+(strike*swing-wind*.19+ripple*drag+expose*.17+shift*.88+ease*.33)*f+articulation;
   const k=keys[blend&&temper>=1?1:0].key;
   if(o.texture.key!==k)o.setTexture(k);
   const dx=x+strike*6*sign+xx*cos-yy*sin,dy=base+xx*sin+yy*cos,roll=angle+sign*pose,tint=flinch>.32?0xffdbb6:0xffffff;
   o.setVisible(true).setAlpha(opacity*reveal).setPosition(dx,dy).setScale(dxScale,dyScale).setRotation(roll).setTint(tint);
   if(blend){
    if(temper>.002&&temper<1){
     blend.setVisible(true).setAlpha(opacity*reveal*temper).setPosition(dx,dy).setScale(dxScale,dyScale).setRotation(roll).setTint(tint);
    }else if(blend.visible)blend.setVisible(false);
   }
  }
 };
 return true;
}
export function streetFoundry(scene,id,scale){
 const a=art[id];if(!a)return null;
 const sx=a.scale*1.025*scale,sy=a.scale*.94*scale,rootRig=scene.add.container(0,0).setScale(sx,sy).setName('boss-foundry-road-'+id);
 const parts=a.layers.map((item,i)=>{
  const {key,rect:[x,y,w,h]}=bake(scene,id,item,i,0),[px,py]=item.joint;
  const o=scene.add.image(px-root[0],py-root[1],key).setOrigin((px-x)/w,(py-y)/h);
  rootRig.add(o);
  o.setVisible(!item.fracture);
  return {o,flex:item.flex,item,dx:px-root[0],dy:py-root[1]};
 });
 rootRig.setFlipX=function(left){this.scaleX=left?-sx:sx;return this;};
 let oldTint;
 rootRig.setTint=function(tint){
  if(oldTint!==tint){parts.forEach(({o})=>o.setTint(tint));oldTint=tint;} return this;
 };
 rootRig.ritual=function(mode='',progress=0,active=true){
  const anticipation=mode==='wind'||mode==='windup';
  const impact=mode==='hit'||mode==='surge';
  const recovery=mode==='recover',fall=mode==='fall';
  const p=unit(progress),v=smooth(0,1,p);
  const deploy=anticipation?.81*v:impact?.81+.18*Math.sin(Math.PI*p)-.14*v:recovery?.67*(1-v):0;
  const onset=anticipation?-v:impact?(-1+2*smooth(0,.59,p))*(1-.88*v):recovery?.12*(1-v):0;
  const arc=onset*(id==='reed'?.30:id==='cinder'?.34:.41)+(fall?.70*p*p:0);
  const dip=id==='cinder'?Math.max(0,-onset)*14:id==='bailiff'?Math.max(0,-onset)*7:0;
  for(const {o,flex,dx,dy,item} of parts){
   const [hx,hy]=item.hinge??[0,0],role=item.streetRole;
   const factor=role==='staff'?1.43:role==='skull'?1.2:role==='vent'?.85:role==='flood'?1.23:1;
   const swing=active?(arc+deploy*.14)*flex*factor:0;
   const extension=active?deploy:0;
   const opacity=item.fracture?smooth(.08,.72,deploy):1;
   if(o.visible!==(opacity>.002))o.setVisible(opacity>.002);
   if(!o.visible)continue;
   o.setAlpha(opacity).setRotation(swing).setPosition(dx+hx*extension+(fall&&active?flex*22*p:0),dy+hy*extension-dip*(active?Math.min(1,Math.abs(flex)*1.8):0));
  }
  return this;
 };
 return rootRig;
}
export function foundryPortrait(id){
 if(id==='breach')return '<svg viewBox="0 0 320 270" aria-hidden="true"><path d="M155 99L129 64 91 45 34 24 56 62 20 70 56 96 27 116 63 127 42 157 86 151 70 185 112 165 109 202 152 175 160 126 168 175 211 202 208 165 250 185 234 151 278 157 257 127 292 116 264 96 300 70 264 62 286 24 229 45 191 64 165 99Z" fill="#38575a" stroke="#19282d" stroke-width="4"/><path d="M38 34l61 42 37 52m-73-65 55 52 16 32m-82-56 51 31 21 42m-75-46 40 17 23 38m170-140-61 42-37 52m73-65-55 52-16 32m82-56-51 31-21 42m75-46-40 17-23 38" fill="none" stroke="#8b9b85" stroke-width="2"/><path d="M137 92L117 69 125 48 139 34 151 27 160 17 169 27 181 34 195 48 203 69 183 92 186 111 202 144 194 186 215 233 185 223 168 251 159 227 143 250 129 224 103 233 122 184 119 148 136 112Z" fill="#696650" stroke="#1b2527" stroke-width="4"/><path d="M124 67l14-17 22-11 22 11 14 17m-53-4 17-9 17 9-4 17-13 16-13-16zm-9 56 26-12 25 12-5 30-20 15-19-15z" fill="none" stroke="#cdad75" stroke-width="3"/><path d="M150 73l8 2m6 0 8-2m-12 48-12 18 12 19 12-19z" fill="none" stroke="#bcdfd0" stroke-width="3"/></svg>';
 const a=art[id]; if(!a)return '';
 return '<svg viewBox="-27 -33 374 298" aria-hidden="true">'+a.layers.filter(l=>!l.fracture).map(({plates,mat})=>'<g'+(mat?' transform="matrix('+mat.join(' ')+')"':'')+'>'+plates.map(p=>{
  const [dk,mi,hi,edge]=p.material;
  return '<path d="'+p.shape+'" fill="'+mi+'" stroke="'+ink+'" stroke-width="2.5"/>'+[p.seams,p.engrave,p.light].map((d,i)=>d?'<path d="'+d+'" fill="none" stroke="'+[dk,hi,edge][i]+'" stroke-width="'+[3,2,2][i]+'"/>':'').join('');
 }).join('')+'</g>').join('')+'</svg>';
}