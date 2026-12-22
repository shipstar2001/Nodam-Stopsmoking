// 대회 별명: 정해진 낱말만 조합해요. 자유 입력을 받지 않아서 욕설·신고 관리가 필요 없어요.
export const ADJ = ['느긋한', '상쾌한', '든든한', '부지런한', '차분한', '씩씩한', '맑은', '가벼운', '꾸준한', '단단한', '포근한', '산뜻한'];
export const ANI = ['수달', '고래', '참새', '여우', '사슴', '거북이', '너구리', '두루미', '다람쥐', '돌고래', '올빼미', '고슴도치'];
export const nameOf = (a, b) => ADJ[a] + ' ' + ANI[b];
export const validName = (a, b) => Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0 && a < ADJ.length && b < ANI.length;
