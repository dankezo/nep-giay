import type {SpeakerKind} from '../render/contract';
type Line=readonly [string,string];
const voices:Record<SpeakerKind,Line[]>={
 guard:[
  ['Cháu cứ thong thả xem. Lối vào ở giữa sân đấy.','Take your time. The entrance is in the middle of the courtyard.'],
  ['Đứng nép sang bên này ngắm, mình chừa lối cho mọi người nhé.','There’s a good view from this side. Let’s leave the entrance clear.'],
 ],visitor:[
  ['Khoan đi đã, mình muốn nhìn kỹ cái mái kia.','Hang on, I want a closer look at that roof.'],
  ['Hóa ra chi tiết bé nhất lại là cái mình nhớ nhất.','Funny how the smallest detail is the one I’ll remember.'],
 ],photo:[
  ['Đứng yên nhé… được rồi, cả chiếc lá cũng vào hình!','Hold still… got it! Even the leaf made it into the frame.'],
  ['Quay một chút về phía hồ nhé. Ừ, đúng góc đó!','Turn a little towards the lake. Yes, just like that!'],
  ['Tấm vừa rồi đẹp đấy. Lần này đến lượt em chụp anh.','That one’s lovely. My turn to take your picture.'],
 ],guitar:[
  ['Ngồi nghe hết đoạn này nhé, điệp khúc sắp tới rồi.','Stay for this bit. The chorus is coming up.'],
  ['Hợp âm cuối để dành cho cơn gió vừa qua.','That last chord was for the breeze.'],
 ],
 tickets:[
  ['Để cô vuốt tờ này cho phẳng. Gió cứ đòi gấp hộ.','Let me smooth that out. The wind keeps folding it.'],
  ['Cô giắt bút sau tai. Cháu thấy nó bên nào?','I tucked my pen behind one ear. Which one?'],
  ['Chậm chân thôi cháu, cái lá vừa sang đường.','Easy there. That leaf was crossing.'],
  ['Giữ hộ cô góc giấy, cái kẹp lại đi chơi rồi.','Hold that corner for me. My clip’s gone missing again.'],
  ['Sáng nào bác đầu ngõ cũng hỏi thăm cô trước, hỏi vé sau.','My neighbour always asks how I am before he asks about tickets.'],
  ['Tờ này cô để riêng, lát có bác quay lại lấy.','I’m keeping this one for someone on his way back.']
 ],tea:[
  ['Ấm này vừa ngấm. Cháu ngồi xuống là kịp.','This pot’s just brewed. Pull up a stool.'],
  ['Đá để riêng nhé, bác hàng xóm còn đang kể chuyện.','Ice on the side. Our neighbour hasn’t finished his story.'],
  ['Chén sứt ở tay cô thôi. Chén đẹp phần khách.','I keep the chipped cup. You get the good one.'],
  ['Ngồi ghế thấp quen rồi, lên ghế cao lại thiếu cái đầu gối để tì.','I like a low stool. Somewhere to rest my elbows.'],
  ['Bác vẫn như mọi hôm chứ? Ít trà, nhiều chuyện!','Your usual? A little tea and a lot of gossip!'],
  ['Cầm chén bằng hai tay nhé, ấm cả mười đầu ngón.','Both hands round the cup. Ten warm fingers.']
 ],baskets:[
  ['Quýt ngọt lắm. Quả chua cô giữ chấm muối rồi.','Sweet tangerines! I saved the sour ones for my salt dip.'],
  ['Nải chuối này đi dạo quanh hồ còn nhiều hơn cô.','These bananas have been round the lake more often than I have.'],
  ['Cháu lấy quả nào? Quả méo cô lỡ bóc ăn rồi.','Which one would you like? I ate the wonky one.'],
  ['Gánh bên này nhẹ rồi, phải đổi bên thôi.','This basket’s lighter now. Time to switch shoulders.'],
  ['Túi của cháu đây. Cô bỏ thêm hai quả bé xíu.','Here’s your bag. I tucked in two little ones.'],
  ['Này, hạt quýt thì nhả vào tay cô. Đừng nhắm cái dép nhé.','Spit the pip into my hand. Spare my sandals.']
 ],shuttle:[
  ['Tớ đếm đến tám rồi! Cậu đếm từ lúc nào mà mới ba?','I make that eight kicks! When did you start counting?'],
  ['Quả này chuyền cho cậu đấy. Ơ, nó chọn cái cây.','This one’s for you! Oh. It picked the tree.'],
  ['Buộc dây giày đã. Lần trước tớ đá bay cả dép.','Let me tie my shoes. Last time my sandal went flying.'],
  ['Cậu đứng dưới nắng đi, tớ nhìn được cả bóng quả cầu.','Stand in the sun. I can follow the shuttlecock’s shadow.'],
  ['Ván này cho tớ làm trọng tài nhé. Tớ hơi mỏi chân.','Can I referee this round? My legs need a break.'],
  ['Khoan! Vừa có chiếc lá giả làm quả cầu.','Wait! That leaf was pretending to be our shuttlecock.']
 ],
 reading:[
  ['Dùng chiếc lá làm dấu trang. Giờ cả cây trông như giá sách.','I used a leaf as a bookmark. Now the whole tree looks like a bookcase.'],
  ['Chương cuối để dành mai đọc. Tôi nói câu này từ hôm qua.','I’m saving the last chapter for tomorrow. I said that yesterday too.'],
  ['Chỗ này hay, để tôi đọc lại một câu.','This bit’s lovely. Let me read that sentence again.'],
  ['Trưa nay mang đúng sách, quên đúng kính.','Brought the right book. Forgot the glasses.'],
  ['Gió lật hộ mất hai trang rồi.','The breeze just turned two pages for me.'],
  ['Tôi nhớ tới đoạn hay. Còn số trang thì quên.','I remember the best part. Just not the page.']
 ],picnic:[
  ['Góc chiếu kia nhờ cậu giữ. Tớ đang bận giữ miếng ổi.','Hold that corner of the mat. I’ve got this guava slice to look after.'],
  ['Miếng cuối chia đôi nhé. Để tớ tìm con dao.','Shall we split the last piece? I’ll find the knife.'],
  ['Cậu mang muối ớt à? Tớ mang ổi. Thế mà hợp.','You brought chilli salt? I brought guava. Good team.'],
  ['Tớ nghe tiếng giòn đấy nhé. Còn cái bánh nào không?','I heard that crunch. Any biscuits left?'],
  ['Cầm hộ quả quýt. Tớ bóc quả… à, nó ở tay cậu rồi.','Hold my tangerine while I peel… oh.'],
  ['Ngồi thêm tí nhé? Nắng vừa dịch tới chỗ mình.','Stay a little longer? The sunshine just found us.']
 ],chess:[
  ['Đừng nhấc chén trà hộ tôi. Tôi đang dùng nó che con xe.','Leave my teacup there. It’s hiding my chariot.'],
  ['Tàn ván chưa ông? Vợ tôi vừa đi chợ vòng thứ hai rồi.','Nearly done? My wife’s on her second lap of the market.'],
  ['Gió có thổi quân nào thì tính là hòa nhé.','If the wind takes a piece, let’s call it a draw.'],
  ['Khoan đã, tôi đang tính nước… trà.','One moment. I’m considering my next sip.'],
  ['Con mã này thuộc hết đường về nhà.','This knight knows every shortcut home.'],
  ['Ông đi rồi à? Tôi mải bóc lạc.','You moved? I was peeling a peanut.'],
  ['Chiếu tướng! À khoan, kính tôi đâu?','Check! Hold on. Where are my glasses?'],
  ['Tôi nhường ông nước đầu. Ngụm đầu thì tôi xin!','You take the first move. I’ll take the first sip!'],
  ['Con pháo đứng đợi từ lúc ấm trà còn nóng.','That cannon’s been waiting since the tea was hot.']
 ],flowers:[
  ['Cô buộc bó này lỏng một chút cho cành cúc khỏi gãy.','A loose tie for these chrysanthemums. Saves the stems.'],
  ['Cắm lọ thấp thôi, để lúc ăn cơm còn thấy mặt nhau.','Use a short vase so you can see each other over dinner.'],
  ['Bông kia bé thật, nhưng cô thích cái cổ nó nghiêng.','That tiny bloom’s my favourite. Look at the little tilt.'],
  ['Bó nhỏ thôi nhé, còn chỗ treo túi xôi.','A small bunch? Leave room for your breakfast.'],
  ['Cúc nhà cô dậy sớm hơn cả cô.','These daisies get up earlier than I do.'],
  ['Chuông xe cô khẽ lắm, sợ hoa giật mình.','I ring my bell softly. The flowers startle easily.'],
  ['Mua hoa tặng ai? À, tặng mình càng tốt.','Flowers for someone? Yourself counts.'],
  ['Mượn cô cái mũi, ngửi hộ nhành này xem.','Lend me your nose. How does this sprig smell?']
 ],pets:[
  ['Gọi tên thì ngó lơ. Sột soạt túi bánh một cái là quay ngay.','His name gets nothing. Rustle a biscuit bag and watch him turn.'],
  ['Thấy cái đuôi thò ra không? Nó tưởng nó trốn kỹ lắm.','See that tail sticking out? She thinks she’s well hidden.'],
  ['Mèo nằm lên áo rồi. Thôi, hôm nay tôi mặc cái khác.','The cat’s on my shirt. Guess I’m wearing something else.'],
  ['Chú Vàng vừa ăn. Đừng tin cái mặt đó!','He just ate. Don’t trust that look!'],
  ['Ghế này mèo đặt từ sáng rồi.','The cat reserved that seat at breakfast.'],
  ['Nó dẫn đường giỏi lắm. Đường ra hàng thịt ấy.','He knows the way. To the butcher, anyway.'],
  ['Con mèo kia là chủ nhà. Tôi chỉ trả tiền điện.','The cat owns the place. I just pay the bills.'],
  ['Ơ, ai dạy nó xin lạc bằng hai mắt thế?','Who taught him to ask for peanuts with his eyes?']
 ],beer:[
  ['Đĩa lạc còn một hạt. Ai kể xong chuyện trước thì lấy.','One peanut left. First to finish their story gets it.'],
  ['Kê giúp tôi cái ghế, chân ngắn quay ra phía đường ấy.','Give my stool a turn. Short leg towards the street.'],
  ['Ông ngồi dịch vào, chừa lối cho xe hoa qua đã.','Move in a touch. Let the flower bike past.'],
  ['Dịch cái ghế một tí. Ừ, giờ vừa cả mùa thu.','Scoot over a bit. There, autumn fits too.'],
  ['Lạc để giữa nhé, đừng để gần tay tôi.','Peanuts in the middle. My hand has a mind of its own.'],
  ['Bọt còn nguyên kìa, ông kể ngắn thôi!','The foam’s still there. Tell the short version!'],
  ['Bàn tôi bốn chân, sao nó cũng biết đi nhỉ?','Four legs on this table, and it still wanders.'],
  ['Cốc của ai có cái bóng cây? Cho tôi đổi!','Who got the glass with the tree reflected in it? Swap?']
 ],fishing:[
  ['Phao nhúc nhích đấy! À, cái bóng con chuồn chuồn.','The float moved! Oh. A dragonfly’s shadow.'],
  ['Bí quyết là kiên nhẫn. Với mang theo bánh mì.','The secret is patience. And a sandwich.'],
  ['Cá bé bác thả lại. Bao giờ gặp nhau thì gật đầu chào.','I let the little ones go. We can nod hello next time.'],
  ['Cá vừa nhắn: hôm nay đến muộn.','The fish sent word. Running late today.'],
  ['Ngồi cả buổi, câu được đúng một chiếc lá.','All morning and I’ve caught precisely one leaf.'],
  ['Khẽ thôi, phao của bác đang ngủ trưa.','Hush. My float is taking its afternoon nap.'],
  ['Tôi thả câu xuống, cá lên ngắm tôi.','I came to watch the fish. They came to watch me.'],
  ['Cá chưa cắn. Muỗi thì đúng giờ lắm.','The fish are late. The mosquitoes are punctual.']
 ]
};
const bags=new Map<string,number[]>(),last=new Map<string,number>();
export function readingTime(line:string){
 return Math.min(8000,Math.max(5100,2400+line.trim().split(/\s+/u).length*240));
}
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
