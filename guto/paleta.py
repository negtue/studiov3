from PIL import Image, ImageDraw, ImageFont
cores=[("#140F0C","tinta"),("#2A7B88","teal"),("#226874","teal escuro"),("#C79674","pele"),("#BD8B69","pele sombra"),("#F4EFE6","creme"),("#3A251B","cabelo"),("#D97A6C","bochecha"),("#59221F","boca"),("#F4C95D","estrela"),("#D97742","alerta"),("#2B2450","noite"),("#7C8FA6","tristeza"),("#8E3D4B","mae"),("#3D5A80","pai"),("#6B4C66","vo dalva")]
cols=4; cw,ch=240,190; pad=26
W=cols*cw+pad*2; H=((len(cores)+cols-1)//cols)*ch+pad*2+70
im=Image.new("RGB",(W,H),"#F4EFE6"); dr=ImageDraw.Draw(im)
try:
    f=ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf",22); fs=ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf",17); ft=ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf",40)
except: f=fs=ft=ImageFont.load_default()
dr.text((pad,pad),"GUTO — paleta",font=ft,fill="#140F0C")
for i,(hex_,nome) in enumerate(cores):
    x=pad+(i%cols)*cw; y=pad+70+(i//cols)*ch
    dr.rounded_rectangle([x,y,x+cw-18,y+118],radius=14,fill=hex_,outline="#140F0C",width=3)
    lum=int(hex_[1:3],16)*.299+int(hex_[3:5],16)*.587+int(hex_[5:7],16)*.114
    dr.text((x+12,y+126),nome,font=f,fill="#140F0C")
    dr.text((x+12,y+152),hex_,font=fs,fill="#6B6259")
im.save(r"C:\Users\adeni\Desktop\studiov3\guto\paleta.png")
print("ok",im.size)
