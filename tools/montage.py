import sys
from PIL import Image
out=sys.argv[1];cols=int(sys.argv[2]);w=int(sys.argv[3]);files=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in files]
ims=[im.resize((w,round(im.height*w/im.width))) for im in ims]
rows=(len(ims)+cols-1)//cols;h=max(im.height for im in ims)
sheet=Image.new('RGB',(cols*w+(cols-1)*6,rows*h+(rows-1)*6),'#888')
for i,im in enumerate(ims):sheet.paste(im,((i%cols)*(w+6),(i//cols)*(h+6)))
sheet.save(out,quality=88)
