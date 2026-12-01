type Line=readonly [string,string];
const voices:Record<'chess'|'flowers'|'pets'|'beer'|'fishing'|'picnic'|'reading',Line[]>={
 reading:[
  ['Gió lật hộ mất hai trang rồi.','The breeze just turned two pages for me.'],
  ['Tôi nhớ tới đoạn hay. Còn số trang thì quên.','I remember the best part. Just not the page.']
 ],picnic:[
  ['Cầm hộ quả quýt. Tớ bóc quả… à, nó ở tay cậu rồi.','Hold my tangerine while I peel… oh.'],
  ['Ngồi thêm tí nhé? Nắng vừa dịch tới chỗ mình.','Stay a little longer? The sunshine just found us.']
 ],chess:[
  ['Khoan đã, tôi đang tính nước… trà.','One moment. I’m considering my next sip.'],
  ['Con mã này thuộc hết đường về nhà.','This knight knows every shortcut home.'],
  ['Ông đi rồi à? Tôi mải bóc lạc.','You moved? I was peeling a peanut.'],
  ['Chiếu tướng! À khoan, kính tôi đâu?','Check! Hold on. Where are my glasses?'],
  ['Tôi nhường ông nước đầu. Ngụm đầu thì tôi xin!','You take the first move. I’ll take the first sip!'],
  ['Con pháo đứng đợi từ lúc ấm trà còn nóng.','That cannon’s been waiting since the tea was hot.']
 ],flowers:[
  ['Bó nhỏ thôi nhé, còn chỗ treo túi xôi.','A small bunch? Leave room for your breakfast.'],
  ['Cúc nhà cô dậy sớm hơn cả cô.','These daisies get up earlier than I do.'],
  ['Chuông xe cô khẽ lắm, sợ hoa giật mình.','I ring my bell softly. The flowers startle easily.'],
  ['Mua hoa tặng ai? À, tặng mình càng tốt.','Flowers for someone? Yourself counts.'],
  ['Mượn cô cái mũi, ngửi hộ nhành này xem.','Lend me your nose. How does this sprig smell?']
 ],pets:[
  ['Chú Vàng vừa ăn. Đừng tin cái mặt đó!','He just ate. Don’t trust that look!'],
  ['Ghế này mèo đặt từ sáng rồi.','The cat reserved that seat at breakfast.'],
  ['Nó dẫn đường giỏi lắm. Đường ra hàng thịt ấy.','He knows the way. To the butcher, anyway.'],
  ['Con mèo kia là chủ nhà. Tôi chỉ trả tiền điện.','The cat owns the place. I just pay the bills.'],
  ['Ơ, ai dạy nó xin lạc bằng hai mắt thế?','Who taught him to ask for peanuts with his eyes?']
 ],beer:[
  ['Dịch cái ghế một tí. Ừ, giờ vừa cả mùa thu.','Scoot over a bit. There, autumn fits too.'],
  ['Lạc để giữa nhé, đừng để gần tay tôi.','Peanuts in the middle. My hand has a mind of its own.'],
  ['Bọt còn nguyên kìa, ông kể ngắn thôi!','The foam’s still there. Tell the short version!'],
  ['Bàn tôi bốn chân, sao nó cũng biết đi nhỉ?','Four legs on this table, and it still wanders.'],
  ['Cốc của ai có cái bóng cây? Cho tôi đổi!','Who got the glass with the tree reflected in it? Swap?']
 ],fishing:[
  ['Cá vừa nhắn: hôm nay đến muộn.','The fish sent word. Running late today.'],
  ['Ngồi cả buổi, câu được đúng một chiếc lá.','All morning and I’ve caught precisely one leaf.'],
  ['Khẽ thôi, phao của bác đang ngủ trưa.','Hush. My float is taking its afternoon nap.'],
  ['Tôi thả câu xuống, cá lên ngắm tôi.','I came to watch the fish. They came to watch me.'],
  ['Cá chưa cắn. Muỗi thì đúng giờ lắm.','The fish are late. The mosquitoes are punctual.']
 ]
};
const bags=new Map<string,number[]>(),last=new Map<string,number>();
export function nextBanter(kind:keyof typeof voices,lang:'vi'|'en'){
 const lines=voices[kind];let bag=bags.get(kind);
 if(!bag?.length){
  bag=lines.map((_,i)=>i);
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}
  if(bag.at(-1)===last.get(kind))[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
  bags.set(kind,bag);
 }
 const index=bag.pop()!;last.set(kind,index);return lines[index][lang==='vi'?0:1];
}
