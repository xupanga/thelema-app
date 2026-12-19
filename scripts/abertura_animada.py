# Gera a abertura animada do Android 12+ (app/android/app/src/main/res/drawable/abertura_animada.xml):
# o aro se fecha, o hexagrama unicursal se desenha num traço só, os 24 riscos acendem,
# a rosa de cinco pétalas abre no meio e o brilho dourado pulsa por trás.
# Depois disso não para: a coroa de riscos gira devagar, o brilho respira e uma luz corre pelo hexagrama,
# até o app tirar a tela (a abertura do app, assets/abertura-app.js, entra no lugar).
# Rodar: python app/scripts/abertura_animada.py
import math, os

OURO, OURO_CLARO = "#e9c46a", "#f6dc93"
# ícone sem fundo: 288dp; o Android mostra só o círculo central (2/3), aqui raio 50 de 150
V = 150

def f(x):
    return ("%.2f" % x).rstrip("0").rstrip(".")

def circulo(r):  # começa no alto, sentido horário
    return "M0,-%s A%s,%s 0 1,1 0,%s A%s,%s 0 1,1 0,-%s" % ((f(r),) * 7)

riscos = []
for i in range(24):
    a = math.radians(i * 15)
    r1, r2 = (39.2, 42.2) if i % 2 == 0 else (40.2, 41.8)
    s, c = math.sin(a), -math.cos(a)
    riscos.append("M%s,%s L%s,%s" % (f(r1 * s), f(r1 * c), f(r2 * s), f(r2 * c)))

def gira(x, y, a):
    return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)

petalas = []
for i in range(5):
    a = math.radians(i * 72)
    pts = [gira(x, y, a) for x, y in [(-3.1, -2.2), (-3.4, -5.6), (0, -7.4), (3.4, -5.6), (3.1, -2.2)]]
    p = "M0,0 C%s,%s %s,%s %s,%s C%s,%s %s,%s 0,0 Z" % tuple(f(v) for pt in pts for v in pt)
    petalas.append(p)

HEX = "M0,-27 L23.38,13.5 L-23.38,-13.5 L0,27 L23.38,-13.5 L-23.38,13.5 Z"


def anim(nome, prop, de, ate, dur, ini=0, interp="fast_out_slow_in", rep=""):
    return ('<objectAnimator android:valueType="floatType" android:propertyName="%s" android:valueFrom="%s" android:valueTo="%s" '
            'android:duration="%d" android:startOffset="%d" android:interpolator="@android:interpolator/%s"%s/>'
            % (prop, de, ate, dur, ini, interp, rep))


def alvo(nome, *animadores):
    corpo = "\n".join("                " + a for a in animadores)
    return ('    <target android:name="%s">\n        <aapt:attr name="android:animation">\n'
            '            <set>\n%s\n            </set>\n        </aapt:attr>\n    </target>' % (nome, corpo))


xml = '''<?xml version="1.0" encoding="utf-8"?>
<!-- Gerado por app/scripts/abertura_animada.py: não editar à mão -->
<animated-vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt">
    <aapt:attr name="android:drawable">
        <vector android:width="288dp" android:height="288dp"
            android:viewportWidth="{V}" android:viewportHeight="{V}">
            <group android:name="tudo" android:translateX="{m}" android:translateY="{m}"
                android:pivotX="0" android:pivotY="0" android:scaleX="0.94" android:scaleY="0.94">
                <path android:name="brilho" android:fillAlpha="0" android:pathData="{brilho}">
                    <aapt:attr name="android:fillColor">
                        <gradient android:type="radial" android:centerX="0" android:centerY="0"
                            android:gradientRadius="40">
                            <item android:offset="0" android:color="#55e9c46a"/>
                            <item android:offset="0.55" android:color="#1ae9c46a"/>
                            <item android:offset="1" android:color="#00e9c46a"/>
                        </gradient>
                    </aapt:attr>
                </path>
                <path android:name="aro" android:pathData="{aro}" android:strokeColor="{ouro}"
                    android:strokeAlpha="0.55" android:strokeWidth="0.9" android:trimPathEnd="0"
                    android:strokeLineCap="round"/>
                <path android:name="aro2" android:pathData="{aro2}" android:strokeColor="{ouro}"
                    android:strokeAlpha="0.3" android:strokeWidth="0.6" android:trimPathEnd="0"/>
                <group android:name="coroa" android:rotation="-30">
                    <path android:name="riscos" android:pathData="{riscos}" android:strokeColor="{ouro}"
                        android:strokeAlpha="0" android:strokeWidth="0.8" android:strokeLineCap="round"/>
                </group>
                <group android:scaleX="1.12" android:scaleY="1.12">
                    <path android:name="hexagrama" android:pathData="{hexa}" android:strokeColor="{ouro}"
                        android:strokeWidth="3" android:strokeLineJoin="round" android:strokeLineCap="round"
                        android:trimPathEnd="0"/>
                </group>
                <group android:scaleX="1.12" android:scaleY="1.12">
                    <path android:name="luz" android:pathData="{hexa}" android:strokeColor="{claro}"
                        android:strokeAlpha="0" android:strokeWidth="3.6" android:strokeLineJoin="round" android:strokeLineCap="round"
                        android:trimPathStart="0" android:trimPathEnd="0.14" android:trimPathOffset="0"/>
                </group>
                <group android:name="rosa" android:scaleX="0" android:scaleY="0" android:rotation="-72">
                    <path android:name="petalas" android:pathData="{petalas}" android:fillColor="{claro}"
                        android:fillAlpha="0" android:strokeColor="{ouro}" android:strokeWidth="0.5"/>
                </group>
            </group>
        </vector>
    </aapt:attr>
{alvos}
</animated-vector>
'''.format(V=V, m=V // 2, brilho=circulo(40) + " Z", aro=circulo(45), aro2=circulo(36.5),
           riscos=" ".join(riscos), hexa=HEX, petalas=" ".join(petalas), ouro=OURO, claro=OURO_CLARO,
           alvos="\n".join([
               alvo("aro", anim("", "trimPathEnd", 0, 1, 650, 0)),
               alvo("aro2", anim("", "trimPathEnd", 0, 1, 650, 120)),
               alvo("hexagrama", anim("", "trimPathEnd", 0, 1, 750, 180)),
               alvo("riscos", anim("", "strokeAlpha", 0, 0.7, 350, 500, "linear")),
               alvo("coroa", anim("", "rotation", -30, 0, 900, 300),
                    anim("", "rotation", 0, 360, 24000, 1200, "linear", ' android:repeatCount="infinite"')),
               alvo("rosa", anim("", "scaleX", 0, 1, 380, 800, "overshoot"),
                    anim("", "scaleY", 0, 1, 380, 800, "overshoot"),
                    anim("", "rotation", -72, 0, 450, 800)),
               alvo("petalas", anim("", "fillAlpha", 0, 0.9, 300, 800, "linear")),
               alvo("brilho", anim("", "fillAlpha", 0, 1, 500, 700, "linear"),
                    anim("", "fillAlpha", 1, 0.45, 1100, 1250, "accelerate_decelerate", ' android:repeatCount="infinite" android:repeatMode="reverse"')),
               alvo("luz", anim("", "strokeAlpha", 0, 0.95, 400, 1150, "linear"),
                    anim("", "trimPathOffset", 0, 1, 2200, 1150, "linear", ' android:repeatCount="infinite"')),
               alvo("tudo", anim("", "scaleX", 0.94, 1, 1150, 0), anim("", "scaleY", 0.94, 1, 1150, 0)),
           ]))

aqui = os.path.dirname(os.path.abspath(__file__))
destino = os.path.join(aqui, "..", "android", "app", "src", "main", "res", "drawable", "abertura_animada.xml")
with open(destino, "w", encoding="utf-8", newline="\n") as s:
    s.write(xml)
print("ok:", os.path.normpath(destino))
