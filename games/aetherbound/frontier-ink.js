import {fieldPortrait,fieldSprite} from './field-creatures.js';
import { foundryPortrait, streetFoundry } from './boss-foundry.js';
// Original ink paths. Shared by the in-world sprites and the Field Journal.
// Coordinates share a planted foot at (100,138); silhouettes and materials are deliberately distinct.
const ART={
 sweep:{
  dark:'#343331',mid:'#64544a',light:'#b09a7d',edge:'#deb88c',
  outline:'M52 137 63 115 65 95 56 69 61 53 77 47 79 29 90 19 102 23 111 37 109 51 132 57 146 67 140 82 157 85 181 67 175 86 153 100 123 98 119 115 123 138 105 139 96 124 91 105 83 128 76 138Z',
  cloth:'M64 83 77 90 99 95 95 110 88 106 78 129 71 121 59 135 65 113Z M106 98 118 96 118 118 121 135 110 135 102 117Z',
  plates:'M61 61 74 49 90 51 92 65 82 74 64 76Z M99 55 116 51 133 56 142 67 134 77 119 75 111 69Z M76 78 92 68 115 72 122 87 114 98 97 100 81 92Z M81 31 91 22 101 26 109 38 104 48 91 51 82 44Z M125 79 140 75 150 89 142 96 128 91Z M149 89 164 83 179 70 174 85 154 97Z',
  shades:'M64 67 83 60 89 62 83 70 65 75Z M108 57 135 61 141 67 119 64Z M84 38 92 34 107 37 104 46 91 48Z M87 80 103 75 116 79 119 86 100 89Z',
  lines:'M82 36 92 30 104 33 M89 40l11 1 M76 52l-10 13 17-4 M113 55l11 10 13 3 M84 85l16 7 16-4 M83 91l12 6 M104 115l11 4 M70 107l9 3 M133 82l7 7 M154 91l13-9',
  marks:'M86 38l12 1 M89 51l8 2 M69 64l4-2 M123 68l7 2 M100 82l6 2 M72 118l5-6 M160 88l13-9',
 },
 sigil:{
  dark:'#273837',mid:'#486460',light:'#819891',edge:'#c1ddcf',
  outline:'M40 138 59 110 58 94 68 74 71 57 61 48 69 33 78 25 92 8 101 28 111 37 119 50 111 57 125 67 133 75 136 62 130 46 134 35 142 34 149 41 148 49 142 63 142 135 137 139 133 98 120 90 117 111 134 137 118 134 107 139 94 129 83 138 70 133 57 138Z',
  cloth:'M73 67 98 63 116 84 110 111 129 134 111 129 105 135 94 123 83 135 70 128 50 136 66 111 64 98Z M114 68 130 72 138 83 131 91 117 82Z',
  plates:'M72 39 92 14 99 29 111 44 105 55 94 61 78 57 70 46Z M68 62 78 55 94 61 105 56 116 62 112 74 98 84 82 79 68 72Z M132 41 139 35 146 40 146 47 140 55 134 49Z',
  shades:'M79 40 94 29 104 42 101 51 89 54 79 47Z M86 84 98 88 110 81 104 111 114 127 105 122 98 113 90 125 79 129 88 109Z M78 60 89 65 101 65 111 60 110 68 98 77 83 72Z',
  lines:'M78 42l10-5 10 4 M81 49l8 3 13-3 M69 69l12 5 M106 71l7-5 M85 87l6 14-9 20 M98 88l1 14 8 17 M70 107l-7 16 M136 59l3 75 M138 40l5 4-5 4',
  marks:'M85 43l5 2 6-2 M84 63l6 3 M102 64l5-3 M95 90v7 M71 116l-4 7 M139 41l2 2-2 4',
 },
 reed:{
  dark:'#2e352b',mid:'#50634b',light:'#9c9870',edge:'#d2d5aa',
  outline:'M38 138 52 126 59 107 48 94 34 101 27 114 31 89 47 78 61 74 66 59 58 44 49 21 63 29 70 41 78 32 79 15 88 25 90 37 106 32 117 19 119 32 114 44 119 60 130 67 152 47 154 31 162 41 168 20 171 36 183 30 174 52 140 82 131 99 137 118 157 134 128 129 113 138 103 123 94 134 79 127 66 138 60 128Z',
  cloth:'M67 67 85 73 104 70 121 65 130 78 123 95 124 112 136 127 122 123 114 134 101 119 93 131 81 122 67 133 64 124 52 131 64 110 62 97 56 88Z',
  plates:'M66 54 78 40 90 44 101 38 115 47 117 57 108 68 94 75 76 67Z M71 73 82 75 94 85 108 75 121 71 118 87 107 98 89 99 75 89Z M141 63 151 54 157 59 148 73 136 77Z',
  shades:'M78 52 89 46 105 45 112 52 105 62 91 64 80 61Z M76 82 91 92 109 85 115 80 110 92 96 97 86 95Z M83 100 94 106 105 102 112 121 103 116 96 125 90 114 80 119Z',
  lines:'M59 34l8 14 M82 24l2 12 M113 27l-6 14 M72 56l9-6 M104 49l8 4 M89 57l7 2 9-4 M38 91l14-8 8 1 M80 78l11 9 M104 86l11-8 M68 100l2 14-8 10 M117 99l4 14 9 11 M151 55l15-11 8-5',
  marks:'M84 54l5 2 M99 54l6-3 M75 68l4 3 M96 77l6-3 M80 108l-4 12 M128 72l6-4 M160 48l5-6',
 },
 cinder:{
  dark:'#3f302a',mid:'#79503b',light:'#b9804d',edge:'#edd0a0',
  outline:'M13 113 27 90 46 81 56 62 78 51 100 51 121 56 138 50 165 57 182 69 191 84 184 97 167 94 159 110 145 110 139 124 133 138 116 138 112 129 113 116 100 118 92 111 75 116 69 135 50 138 47 130 54 116 43 113 25 119Z',
  cloth:'M46 104 72 92 108 95 130 106 122 119 106 117 96 110 70 118 61 135 51 136 54 124Z M127 115 143 110 134 137 118 136 117 128Z',
  plates:'M30 89 49 80 60 65 82 57 94 61 85 74 68 82 62 94 48 104 30 106 21 113Z M80 77 100 59 123 63 142 57 161 63 166 77 154 89 132 94 116 88 98 98 83 95Z M152 80 166 72 181 77 186 85 180 93 165 90 155 100 144 101 143 91Z M29 94 51 88 48 98 37 104 19 109Z',
  shades:'M70 73 82 62 91 65 83 73Z M94 82 105 68 123 73 145 65 157 70 148 80 128 84 117 78 101 86Z M160 83 175 79 183 85 178 89 165 87Z M47 102 64 95 73 97 61 107 50 110Z',
  lines:'M44 86l13-5 12-12 12-5 M62 91l13-3 11-14 M93 84l15-10 9 2 M114 81l16 7 19-6 M144 66l12 4 7 8 M163 89l9-5 8 3 M154 96l-7 9 M65 112l-4 15 M124 115l1 10 M26 109l15-6',
  marks:'M33 97l9-3 M61 85l6-4 M76 78l5-4 M99 68l7-4 M129 67l11-4 M143 86l9-3 M171 82l8 1 M57 128l-3 4 M121 129v4',
 },
 bailiff:{
  dark:'#27332e',mid:'#526259',light:'#94876b',edge:'#d6bc80',
  outline:'M28 138 45 125 48 106 39 91 45 68 62 56 69 41 70 22 79 12 89 21 96 9 107 20 120 12 129 24 131 45 144 58 153 69 159 87 150 97 154 120 172 138 145 134 127 139 117 125 116 106 103 114 91 105 86 124 77 139 55 133Z',
  cloth:'M53 83 74 85 93 97 90 108 84 124 76 136 57 128 38 135 48 119 50 98Z M107 100 124 88 145 82 151 102 149 117 163 134 143 128 126 136 119 123 118 106Z',
  plates:'M74 25 81 17 91 28 97 15 108 27 118 17 125 26 126 45 116 56 99 61 81 54 72 43Z M47 70 65 56 79 60 83 73 75 81 57 85 44 80Z M119 60 135 56 151 69 155 82 143 86 127 81 118 73Z M76 82 85 68 99 61 115 66 127 80 121 100 102 111 83 100Z M48 92 58 88 70 94 69 110 62 118 52 111Z M132 94 142 89 152 95 148 110 141 118 130 111Z',
  shades:'M80 34 99 30 120 34 120 42 111 49 99 52 89 48 80 42Z M53 70 65 62 78 66 70 74 57 78Z M124 65 134 62 146 70 146 78 130 74Z M85 78 101 72 117 78 113 95 103 102 89 96Z',
  lines:'M80 30l19-5 21 5 M80 43l10 5 9 1 11-2 11-5 M95 49l4 9 6-8 M51 73l13-7 10 1 M128 67l10 1 10 8 M91 78l10-3 10 3 3 10-5 8-8 3-9-4-4-8Z M101 79v16 M92 87h19 M56 100l6 3 3 5 M134 102l7-4 6 4 M63 116l-4 9 M134 117l4 10',
  marks:'M84 38l11 1 M105 39l11-1 M62 70l3-2 M135 69l4 2 M94 91l5 5 M102 79l5 2 M54 108l3 3 M146 106l-3 3 M68 129l3-6 M129 126l3 5',
 },
};
export function portrait(id){
 if(id==='sweep'||id==='sigil')return fieldPortrait(id);
 if(['reed','cinder','bailiff'].includes(id))return foundryPortrait(id);
 const a=ART[id];if(!a)return '';
 const path=(d,attrs)=>'<path d="'+d+'" '+attrs+'/>';
 return '<svg viewBox="10 6 184 140" aria-hidden="true">'+
  path(a.outline,'fill="'+a.dark+'" stroke="#151f1d" stroke-width="3" stroke-linejoin="round"')+
  path(a.cloth,'fill="'+a.mid+'" stroke="#1c2723" stroke-width="1.5"')+
  path(a.plates,'fill="'+a.light+'" stroke="#202724" stroke-width="1.8" stroke-linejoin="round"')+
  path(a.shades,'fill="'+a.dark+'" opacity=".88"')+
  path(a.lines,'fill="none" stroke="#202720" stroke-width="1.5" stroke-linecap="round"')+
  path(a.marks,'fill="none" stroke="'+a.edge+'" stroke-width="1.35" stroke-linecap="round"')+'</svg>';
}
export function inkSprite(scene,id,scale=1){
 if(id==='sweep'||id==='sigil')return fieldSprite(scene,id,'frontier-ink-v2-'+id,0,0,'whole').setScale(scale*.56);
 if(id==='reed'||id==='cinder'||id==='bailiff')return streetFoundry(scene,id,scale);
 const a=ART[id],key='frontier-ink-v2-'+id;
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,400,300),c=t.context;
  c.scale(2,2);c.lineJoin='round';c.lineCap='round';
  const put=(d,fill,stroke,width=1)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}};
  put(a.outline,a.dark,'#161f1c',3.2);
  put(a.cloth,a.mid,'#1c2723',1.5);
  put(a.plates,a.light,'#202724',1.8);
  c.globalAlpha=.88;put(a.shades,a.dark);c.globalAlpha=1;
  c.save();c.clip(new Path2D(a.outline));c.lineWidth=.55;
  // Directional etching, clipped to the planted illustration.
  for(let i=22;i<195;i+=4){
   c.strokeStyle=i%12===2?'rgba(222,211,170,.19)':'rgba(21,27,22,.22)';
   c.beginPath();c.moveTo(i-16,138);c.lineTo(i+17,20+(i%13)*2);c.stroke();
  }
  c.restore();
  put(a.lines,null,'#202720',1.55);put(a.marks,null,a.edge,1.45);
  t.refresh();
 }
 return scene.add.image(0,0,key).setOrigin(id==='sweep'?.465:.5,138/150).setScale(scale/2);
}
