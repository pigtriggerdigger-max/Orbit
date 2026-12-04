export const RAMP={width:3.05,length:3.1,lip:.84,cost:2,minSpeed:8.5,launchSpeed:15.8,airMs:790};
export const FERRIS={id:17,wreck:2501,x:20,z:56,ex:-20,ez:4,radius:7.55,warn:2300,roll:4850};
const dx=FERRIS.ex-FERRIS.x,dz=FERRIS.ez-FERRIS.z,distance=Math.hypot(dx,dz);
const tx=dx/distance,tz=dz/distance;
export function ferrisPose(elapsed){
 const moving=elapsed>=0,p=Math.max(0,Math.min(1,elapsed/FERRIS.roll)),f=p*(1.6-.6*p);
 const tilt=Math.max(0,Math.min(1,(p-.85)/.15));
 return {phase:!moving?'warning':p<1?'rolling':'wreck',x:FERRIS.x+dx*f,z:FERRIS.z+dz*f,
  y:!moving?10.52:7.9+2.62*Math.max(0,1-p*11)-1.15*tilt,
  yaw:!moving?0:Math.atan2(-dz,dx),spin:!moving?0:-distance*f/FERRIS.radius,tilt:tilt*.27,t: p};
}
export function ferrisLane(x,z,pose,long=4.75,wide=2.35){
 const u=x-pose.x,v=z-pose.z;
 return Math.abs(u*tx+v*tz)<long&&Math.abs(u*tz-v*tx)<wide;
}
export function rampLocal(r,x,z){
 const dx=x-r.x,dz=z-r.z,s=Math.sin(r.a),c=Math.cos(r.a);
 return {u:dx*s+dz*c,v:dx*c-dz*s};
}
export function rampHeight(r,x,z){
 const {u,v}=rampLocal(r,x,z);
 if(Math.abs(v)>RAMP.width*.5||Math.abs(u)>RAMP.length*.5)return 0;
 return (u/RAMP.length+.5)*RAMP.lip;
}
export function rampCanLaunch(r,p){
 const {u,v}=rampLocal(r,p.x,p.z);
 return u>=.37&&u<=RAMP.length*.5&&Math.abs(v)<=RAMP.width*.5&&p.v>=RAMP.minSpeed&&Math.cos(p.a-r.a)>.81;
}
