// Coordinates of the original reference walks. These do not move when
// the in-game cameras shift to avoid a lamp or tree.
const viewpoints=[
  [-34.565560,-58.502135,132,14],[-34.593292,-58.515770,288,16],
  [-34.584781,-58.508738,12,10],[-34.601912,-58.497980,176,6],
  [-34.617270,-58.507728,265,7],[-34.577922,-58.494795,113,6],
  [-34.595576,-58.497851,247,7],[-34.614242,-58.438295,179,21],
  [-34.639596,-58.440494,264,17],[-34.632043,-58.456589,277,13],
  [-34.582335,-58.479687,49,14],[-34.626932,-58.510923,210,14],
  [-34.629865,-58.517018,106,10],[-34.662208,-58.487881,242,14],
  [-34.651722,-58.387341,62,13],[-34.641680,-58.421871,250,7]
]
export function studyLink(id){
  const [lat,lon,heading,pitch]=viewpoints[id-1]
  const query=new URLSearchParams({api:'1',map_action:'pano',viewpoint:lat.toFixed(6)+','+lon.toFixed(6),heading,pitch,fov:81})
  return 'https://www.google.com/maps/@?'+query
}
