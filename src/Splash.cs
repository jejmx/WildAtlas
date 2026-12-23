using System;
using System.Windows.Forms;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;

sealed class Splash : Control {
 readonly Image art;
 int step;
 readonly string[] phases={Atlas.L("正在准备图鉴","Preparing Wild Atlas"),Atlas.L("正在初始化显示组件","Starting the interface"),Atlas.L("正在读取本地存档","Reading local saves"),Atlas.L("正在生成种群与收藏概览","Preparing the population and collection overview")};
 public Splash(){
  Dock=DockStyle.Fill;DoubleBuffered=true;ResizeRedraw=true;
  art=Image.FromFile(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"ridge.jpg"));
 }
 public void Set(int value){step=value;Refresh();}
 protected override void Dispose(bool disposing){if(disposing)art.Dispose();base.Dispose(disposing);}
 protected override void OnPaint(PaintEventArgs e){
  var g=e.Graphics;
  float w=Width,h=Height;
  if(w<1||h<1)return;
  g.Clear(Color.FromArgb(13,43,44));
  float hh=Math.Min(h,w*.56f);
  g.InterpolationMode=InterpolationMode.HighQualityBicubic;
  g.DrawImage(art,new RectangleF(0,0,w,hh));
  float scale=Math.Min(w/1100f,h/620f),x=w*.082f,y=hh*.33f;
  using(var shade=new LinearGradientBrush(new PointF(0,hh*.7f),new PointF(0,hh),Color.FromArgb(0,13,43,44),Color.FromArgb(13,43,44)))
    g.FillRectangle(shade,0,hh*.7f,w,hh*.30f);
  using(var gold=new SolidBrush(Color.FromArgb(246,203,136)))
  using(var soft=new SolidBrush(Color.FromArgb(206,224,218)))
  using(var title=new Font("Microsoft YaHei UI",53*scale,FontStyle.Bold,GraphicsUnit.Pixel))
  using(var small=new Font("Microsoft YaHei UI",15*scale,FontStyle.Regular,GraphicsUnit.Pixel))
  using(var label=new Font("Segoe UI",14*scale,FontStyle.Bold,GraphicsUnit.Pixel)){
   g.DrawString("W I L D    A T L A S     /     "+UpdatePackage.Current,label,gold,x,y);
   g.DrawString(Atlas.L("荒野图鉴","Wild Atlas"),title,Brushes.White,x-5*scale,y+26*scale);
   g.DrawString(Atlas.L("猎获记录    ·    种群观察    ·    个人收藏","Harvests    ·    Populations    ·    Collections"),small,soft,x,y+117*scale);
   g.DrawString(phases[step],small,soft,x,h-99*scale);
   g.DrawString("0"+(step+1)+"   /   04",label,gold,w-x-75*scale,h-99*scale);
   for(int i=0;i<4;i++)g.FillRectangle(i<=step?gold:Brushes.DarkSlateGray,x+i*(w-2*x)/4,h-56*scale,(w-2*x)/4-6*scale,3*scale);
  }
 }
}
