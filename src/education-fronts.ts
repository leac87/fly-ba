// These records supplement the municipal school models. Each campus can
// have several teaching units. A directory record is not a campus count.
// Last field indicates a usable USIG parcel image. Materials and entrance
// proportions are interpretations, especially when the tenant has changed.
const palette={
  beige:['#d2c4ac','#85725c','#395046'],chalk:['#ebe9db','#aaa99b','#354757'],
  gold:['#e6c88d','#ac7149','#643d2c'],green:['#e2ddcb','#437560','#2c5043'],
  grey:['#c3c8c5','#71787e','#33465b'],red:['#ac5040','#703e34','#832e2c'],
  rust:['#e6d7be','#894333','#51382f'],sage:['#c0c8ad','#717c65','#3c5046'],
  blue:['#e1e3da','#3d5c79','#203d63'],brown:['#b57e58','#71492d','#533e30']
}
type Style='iron'|'band'|'brick'|'pediment'|'arcade'|'classical'|'portal'
type Profile=[number,string,Style,keyof typeof palette,number,boolean]
export const schoolFronts:Profile[]=[
  [30928,'93-098B-000','iron','beige',0,false],
  [44276,'93-092-000B','iron','rust',0,false],
  [32568,'93-187-000A','band','grey',0,false],
  [44988,'83-048-000','iron','green',0,false],
  [40530,'83-121A-000','iron','gold',0,false],
  [38520,'87-077A-015A','pediment','rust',3,true],
  [32633,'76-037-017A','iron','blue',0,false],
  [41687,'77-013C-005','brick','rust',2,true],
  [32984,'71-020-000','iron','beige',0,false],
  [32455,'63-113-001A','band','chalk',2,true],
  [39757,'77-081-002A','brick','rust',3,true],
  [34949,'78-115-001A','brick','red',1,true],
  [43820,'51-024-001A','portal','red',1,true],
  [34259,'80-102-004C','classical','chalk',3,true],
  [30077,'65-035-009','arcade','gold',3,true],
  [39228,'54-203-022C','iron','green',0,false],
  [37990,'66-043-000','iron','blue',0,false],
  [34311,'51-121-021C','brick','green',3,true],
  [34649,'48-083-017','iron','grey',0,true],
  [34971,'39-066-004M','band','gold',3,true],
  [36555,'57-033-001A','classical','green',2,true],
  [44601,'39-094-024A','brick','brown',1,true],
  [32420,'50-081-003A','classical','beige',3,true],
  [32021,'42-008-018D','iron','green',0,true],
  [34583,'25-036-009A','iron','green',0,true],
  [31121,'37-144-011A','brick','rust',3,true],
  [31165,'23-064-017A','iron','blue',0,true],
  [36112,'47-154-028','portal','red',1,true],
  [39734,'35-064-001A','iron','beige',0,false],
  [35805,'31-031-023','classical','beige',2,true],
  [41910,'45-105-023B','arcade','rust',1,true],
  [38078,'45-079-010','portal','blue',1,true],
  [37926,'44-002T-034C','iron','blue',0,false],
  [33694,'35-059-006','band','sage',3,true],
  [33358,'45-157-008C','iron','rust',0,true],
  [30838,'23-002-042A','classical','sage',3,true],
  [40194,'40-130-004','classical','beige',2,true],
  [37474,'36-046-007','portal','grey',1,true],
  [40009,'36-027A-010A','classical','chalk',2,true],
  [44257,'36-001-013A','pediment','grey',1,true],
  [36110,'19-026-022','iron','gold',0,true],
  [40180,'36-077-004','classical','green',3,true],
  [41769,'36-094-027','brick','red',0,true],
  [32042,'19-151-017','band','chalk',2,true],
  [31298,'19-098-015B','arcade','green',2,true],
  [38488,'19-131-005B','band','brown',2,true],
  [41795,'28-034-033A','portal','beige',1,true],
  [39025,'30-053-002B','iron','beige',0,true],
  [30441,'21-037-005B','band','grey',3,true],
  [44973,'15-115-026A','portal','grey',1,true],
  [42798,'32-101-039A','classical','beige',1,true],
  [31461,'11-021-001B','brick','red',3,true],
  [31604,'11-056-004E','portal','rust',1,true],
  [32081,'5-010-028B','arcade','beige',3,true],
  [36526,'24-102-011','arcade','chalk',2,true],
  [30308,'7-017-049B','classical','gold',3,true],
  [38223,'16-045-001C','iron','blue',0,true],
  [40502,'14-027-001','band','beige',2,true],
  [32662,'3-005-004B','arcade','chalk',3,true],
  [44415,'5-041-001','classical','beige',1,true],
  [31806,'2-013-016','brick','gold',2,true],
  [37775,'2-010-011','portal','brown',3,true],
  [31232,'97-038-002','iron','sage',0,false],
  [39986,'4-033-001','iron','rust',0,true],
  [34389,'6-020-007B','band','chalk',3,true]
]
const profiles=new Map(schoolFronts.map(r=>[r[0],r] as const))
export function schoolFront(id:number,lot:string){
  const entry=profiles.get(id)
  if(!entry||lot!==entry[1])return
  const [paint,base,ink]=palette[entry[3]]
  return {style:entry[2],bays:entry[4],paint,base,ink}
}

// Move the viewpoint inside a foreground railing or clear of a tree.
export const schoolApproach:Record<number,[number,number,number,number]>={
  34389:[1608.502,3677.916,1.2567,0.073],
  32081:[-769.441,423.302,-0.1705,0.0761],
  34583:[-6515.744,-5526.795,0.8655,0.0761],
  31461:[-1362.658,-1551.401,-0.8713,0.073],
  44988:[-12045.267,-1008.121,2.8612,0.0731],
  36110:[-3684.304,-1122.42,-0.0321,0.082]
}
