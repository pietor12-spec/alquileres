"""Une los fotogramas en un bucle sin saltos: el principio se funde con lo que vendría después del final."""
import sys,subprocess; from PIL import Image
d,F,X,fps,sal,crf=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5],'20'; im=lambda i:Image.open(f'{d}{i:04d}.jpg').convert('RGB'); W,H=im(0).size
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',fps,'-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-profile:v','high','-preset','veryfast','-crf',crf,'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','192','-movflags','+faststart',sal],stdin=subprocess.PIPE)
for i in range(F):
    a=im(i); a=Image.blend(im(F+i),a,i/X) if i<X else a; p.stdin.write(a.tobytes())
p.stdin.close(); sys.exit(p.wait())
