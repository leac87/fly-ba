// Front elevations read from the municipal parcel archive. Each bay gives
// its centre and opening width in percent of the fitted street wall.
// These are visual proportions, not a survey of private floor plans.
export type Opening='wood'|'iron'|'arch'|'fan'|'garage'|'slats'|'grille'|'french'|'glass'|'blind'|'shutter'|'round'|'vent'|'porch'|'fold'
export type Bay=[Opening,number,number]
export type Rail='iron'|'cast'|'solid'|'tube'|'cut'|'baluster'|'garden'|'bow'
export type Balcony=[number,number,Rail]
export type Skin='stone'|'brick'|'band'|'stucco'|'render'|'tudor'|'tile'
export type Elevation={
  skin:Skin;wall:string;trim:string;joinery:string
  street:Bay[];up:Bay[];balconies:Balcony[]
}
function face(skin:Skin,wall:string,trim:string,joinery:string,street:Bay[],up:Bay[],balconies:Balcony[]=[]):Elevation{
  return {skin,wall:'#'+wall,trim:'#'+trim,joinery:'#'+joinery,street,up,balconies}
}
export const homes:Record<number,Elevation>={
  1:face('stucco','ece5d4','ddd2bb','593627',[['garage',22,38],['wood',53,13],['grille',81,25]],[['grille',17,20],['grille',49,23],['grille',81,24]]),
  2:face('stone','ded6c6','fff1dc','623427',[['iron',23,29],['wood',57,13],['wood',81,22]],[['french',24,18],['french',80,17]],[[24,36,'baluster'],[80,28,'baluster']]),
  3:face('stone','af9d82','deccb1','423331',[['grille',16,15],['arch',49,19],['grille',82,16]],[['french',16,15],['french',49,20],['french',82,15]],[[49,32,'cast']]),
  4:face('brick','994d3c','ded7c8','503b34',[['garage',24,39],['porch',53,16],['grille',80,29]],[['grille',19,22],['grille',79,25]]),
  5:face('brick','995942','dac7ae','493630',[['fold',24,40],['porch',56,15],['glass',81,23]],[['glass',25,19],['shutter',76,23]]),
  6:face('stone','bab9ab','f4e9d3','224943',[['grille',18,15],['iron',51,18],['iron',81,14]],[['french',18,14],['french',51,16],['french',81,14]],[[18,23,'cut'],[51,24,'cut'],[81,22,'cut']]),
  7:face('stone','e8e5dc','f9f4e6','794629',[['grille',11,8],['grille',22,8],['grille',33,8],['arch',51,13],['garage',79,34]],[['french',23,21],['shutter',78,21]],[[23,36,'iron']]),
  8:face('stucco','e7e4da','c7c7bf','2a2928',[['grille',17,16],['garage',51,34],['arch',85,13]],[['fan',17,13],['arch',51,15],['fan',85,13]],[[51,29,'garden']]),
  9:face('brick','925e3e','c4a98a','283831',[['grille',20,24],['porch',54,17],['grille',83,18]],[['blind',23,20],['french',68,21]],[[68,42,'garden']]),
  10:face('stone','e0ccb2','f6ead1','413b35',[['fan',20,24],['blind',52,17],['arch',81,17]],[['french',21,17],['french',79,15]],[[21,32,'cast'],[79,25,'cast']]),
  11:face('stone','ddd6be','f4f1df','343b36',[['arch',13,13],['fan',48,21],['arch',83,19]],[['fan',20,18],['fan',70,20]],[[20,25,'cast'],[70,26,'cast']]),
  12:face('band','d4c6ad','eee2d1','372921',[['garage',21,31],['grille',53,10],['grille',75,14],['wood',92,10]],[['blind',30,23],['blind',77,21]],[[49,85,'cut']]),
  13:face('stone','f0e9da','dcd6c7','214034',[['fan',12,13],['grille',30,13],['arch',60,11],['fold',84,25]],[['french',19,16],['shutter',51,14],['french',84,13]],[[19,23,'cast'],[84,20,'cast']]),
  14:face('brick','9c5542','eee3cf','453631',[['arch',15,13],['slats',61,56]],[['blind',35,23],['french',70,25]],[[54,69,'iron']]),
  15:face('stone','ccc6b8','f3e8d7','382d29',[['fan',19,18],['fan',49,15],['arch',81,17]],[['fan',19,20],['fan',49,13],['fan',81,17]],[[19,30,'baluster'],[81,29,'iron']]),
  16:face('stucco','d2bcb1','eee0d5','63594c',[['fold',22,33],['iron',54,19],['grille',81,18]],[['shutter',22,15],['glass',74,21]],[[22,34,'solid']]),
  17:face('stucco','eeeadf','d7d1c5','2c3234',[['arch',12,13],['grille',32,19],['garage',75,37]],[['fan',26,18],['fan',73,21]],[[50,70,'baluster']]),
  18:face('brick','c18d68','9e543a','332e2f',[['iron',14,16],['slats',65,50]],[['grille',28,21],['grille',76,19]]),
  19:face('brick','ac6640','ecdfd2','72503d',[['slats',24,37],['fold',61,30],['wood',89,10]],[['glass',29,22],['glass',66,21]]),
  20:face('brick','a44e40','ede4d2','552e27',[['grille',18,19],['porch',47,16],['fold',78,34]],[['french',23,17],['glass',70,28]],[[48,78,'tube']]),
  21:face('stucco','ded9c6','eee9d8','4f3022',[['glass',20,14],['wood',45,13],['garage',78,32]],[['french',27,20],['shutter',79,19]],[[27,29,'garden']]),
  22:face('tudor','85432d','e0ceac','683622',[['arch',15,18],['grille',44,16],['grille',61,8],['garage',83,24]],[['glass',16,16],['glass',47,15],['glass',83,15]]),
  23:face('stone','d4b594','eee1c9','362f2c',[['arch',14,13],['grille',34,13],['fold',70,42]],[['fan',22,15],['fan',54,18],['blind',81,15]],[[53,63,'cut']]),
  24:face('stucco','eae8db','f4f2df','4b302a',[['grille',18,20],['arch',46,14],['iron',74,28]],[['shutter',31,19],['vent',79,28]]),
  25:face('brick','f3cebb','bbd6df','435668',[['arch',13,12],['fold',53,49],['wood',90,11]],[['shutter',25,22],['shutter',68,25]]),
  26:face('stone','d1d0c4','f8f2e4','3c3c38',[['iron',24,22],['blind',70,21]],[['blind',22,17],['blind',71,19]],[[22,26,'iron'],[71,26,'iron']]),
  27:face('tile','696b6b','dad5c6','273333',[],[]),
  28:face('stone','efead7','ffffee','202522',[['garage',32,53],['iron',67,11],['wood',87,12]],[['fan',37,23],['round',86,11]],[[37,44,'cast']]),
  29:face('stucco','d39a4a','fff3cf','894125',[['garage',27,40],['arch',77,23]],[['fan',25,19],['fan',72,20]],[[25,29,'garden'],[72,28,'garden']]),
  30:face('render','e1e0d9','c8c9be','2a3c59',[['slats',37,46],['wood',85,12]],[['blind',27,19],['french',81,18]],[[50,95,'cast']]),
  31:face('stucco','bca58b','dbccb5','43332c',[['arch',10,11],['blind',36,16],['blind',64,16],['arch',90,10]],[['blind',13,13],['blind',86,14]],[[13,23,'solid'],[86,22,'solid']]),
  32:face('stone','e6d2ac','f7e6cb','322f2c',[['iron',13,13],['iron',36,15],['grille',78,25]],[['french',20,14],['french',48,15],['french',78,14]],[[50,88,'cast']]),
  33:face('tile','d9d1b8','d5bc93','60402c',[['wood',17,16],['grille',54,25],['garage',83,20]],[['blind',34,27],['vent',76,19]]),
  34:face('stone','e4d4c1','efe6d3','653821',[['wood',11,12],['wood',27,12],['wood',43,11],['grille',80,15]],[['french',27,17],['french',80,15]],[[27,28,'cast'],[80,25,'cast']]),
  35:face('stucco','f2edde','edeadd','1c3833',[['grille',20,21],['porch',54,13],['fold',79,27]],[['vent',26,8],['vent',36,8],['shutter',66,16],['glass',87,12]]),
  36:face('stone','d9cbb7','eee4d1','5e3d31',[['fan',18,19],['fan',48,16],['arch',83,14]],[['fan',18,16],['fan',48,16],['fan',82,14]],[[49,87,'cast']]),
  37:face('stucco','ebe7de','fffbee','405151',[['fan',28,18],['arch',64,16],['grille',86,15]],[['fan',28,20],['shutter',74,17]],[[28,27,'solid']]),
  38:face('brick','b47d57','f0eadc','6e3d29',[['garage',24,32],['wood',48,12],['grille',72,23]],[['grille',39,24],['grille',77,17]]),
  39:face('stone','bba18c','e0c8ae','5b2c20',[['wood',10,10],['slats',30,22],['wood',51,11],['grille',74,14],['wood',91,10]],[['french',18,13],['french',35,13],['vent',58,8],['french',81,14]],[[26,36,'baluster'],[81,25,'baluster']]),
  40:face('tudor','e3dcc6','f8eee0','482f25',[['glass',21,23],['porch',51,13],['grille',79,21]],[['glass',22,21],['glass',55,23],['glass',81,12]]),
  41:face('tile','efeee5','dbd5c9','524d46',[['iron',11,12],['blind',38,19],['fold',76,36]],[['blind',28,24],['glass',73,25]]),
  42:face('render','ceb598','f4efdc','e8e1cb',[['fold',23,32],['grille',58,20],['wood',86,12]],[['glass',25,27],['glass',74,27]],[[50,93,'tube']]),
  43:face('tile','f5f4e9','d8d7cc','242329',[['iron',10,11],['garage',38,30],['vent',68,16],['iron',91,10]],[['glass',26,24],['glass',70,24]],[[54,83,'tube']]),
  44:face('tile','b9826f','e8ded0','624a3d',[['fold',22,34],['iron',51,12],['fold',77,30]],[['blind',25,21],['shutter',69,22]],[[45,84,'tube']]),
  45:face('brick','866555','d7d8d3','e6dfd2',[['fold',28,38],['grille',66,17],['iron',90,11]],[['glass',29,33],['glass',69,32]],[[50,92,'tube']]),
  46:face('stone','e6e4df','fff7e8','272c2c',[['fan',21,21],['arch',54,14],['fan',81,16]],[['french',21,16],['french',54,15],['french',81,15]]),
  47:face('render','c2af96','d9d3ba','654938',[['grille',25,29],['wood',52,12],['garage',77,30]],[['glass',22,28],['shutter',74,19]],[[45,85,'iron']]),
  48:face('stone','debfad','eed4c3','653420',[['arch',10,11],['fold',33,25],['arch',57,11],['fan',76,13],['arch',92,10]],[['fan',13,11],['fan',33,13],['fan',72,13],['fan',88,11]],[[24,38,'baluster'],[73,23,'baluster']])
}
