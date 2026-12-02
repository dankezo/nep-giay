// Lot numbers below 15 retain the original tiled shophouses.
export const townhouse = {
 timber:15, corner:16, loggia:17, screen:18, enclosed:19, glass:20,
 courtyard:21, stepped:22, workshop:23, gallery:24, fins:25, terrace:26,
} as const;

const h=townhouse;
export const silkRow=[h.timber,1,h.loggia,h.courtyard,5,h.corner,h.glass,h.stepped,3,h.workshop,h.terrace,8,h.gallery,h.enclosed];
export const railwayRow=[h.workshop,h.stepped,2,h.gallery,h.loggia,h.timber,h.terrace];
export const lakeRow=[3,h.corner,h.courtyard,5,h.stepped,h.loggia,2,h.timber];
export const alleyRow=[h.workshop,h.enclosed,2,h.terrace,h.timber,h.gallery,6,h.courtyard];
export const cathedralRow=[h.corner,3,h.courtyard,6,h.stepped,4,h.timber];
const trading=[2,h.timber,h.enclosed,6,h.loggia,10,0,h.workshop,11,h.corner,h.courtyard,1,h.glass,12];
const boulevard=[h.corner,7,h.stepped,3,h.glass,8,6,h.fins,h.courtyard,14,1];
const residential=[h.loggia,h.enclosed,2,h.screen,h.workshop,13,h.terrace,h.gallery,9,h.glass,h.fins,4];

export function streetRow(name:string){
 if(/Nhà Thờ|Nhà Chung|Ấu Triệu|Lý Quốc Sư/.test(name))return cathedralRow;
 if(/Tràng Tiền|Tràng Thi|Hàng Khay|Phạm Ngũ Lão|Ngô Quyền|Tông Đản|Phan Chu Trinh|Hai Bà Trưng|Lê Lai|Tháng Tám/.test(name))return boulevard;
 if(/Hàng |Đồng Xuân|Cầu Đông|Ô Quan Chưởng|Bát Đàn|Bát Sứ/.test(name))return trading;
 if(/Phùng Hưng|Trần Phú/.test(name))return railwayRow;
 if(/^(Ngõ|Ngách|Hẻm)/.test(name))return alleyRow;
 return residential;
}
