# Route data for the cockpit film. Ship cruises at Voyager 1's real speed, 17 km/s. Distances along one straight line from Earth (idealised, planets aligned).
AU=1.495978707e11; LY=9.4607304725808e15; C=299792458.0; V=17000.0  # Voyager 1: about 17 km/s
# (id, name, visual kind, leg distance from previous stop in metres)
STOPS=[
 ("earth","EARTH","earth",0.0),
 ("moon","MOON","moon",3.844e8),
 ("venus","VENUS","venus",0.277*AU),
 ("mercury","MERCURY","mercury",0.33*AU),
 ("sun","THE SUN","sun",0.382*AU),
 ("mars","MARS","mars",1.524*AU),
 ("jupiter","JUPITER","jupiter",3.68*AU),
 ("saturn","SATURN","saturn",4.34*AU),
 ("uranus","URANUS","uranus",9.65*AU),
 ("neptune","NEPTUNE","neptune",10.88*AU),
 ("pluto","PLUTO","pluto",9.4*AU),
 ("heliopause","EDGE OF THE SUN'S BUBBLE","bubble",80.0*AU),
 ("oort","OORT CLOUD","oort",1880*AU),
 ("proxima","PROXIMA CENTAURI","proxima",None,4.24*LY),
 ("milkyway","CENTRE OF THE MILKY WAY","galaxy",None,26000*LY),
 ("andromeda","ANDROMEDA GALAXY","andromeda",None,2.5e6*LY),
 ("virgo","VIRGO CLUSTER","cluster",None,5.4e7*LY),
 ("attractor","GREAT ATTRACTOR","cluster2",None,2.2e8*LY),
 ("web","THE COSMIC WEB","web",None,1.0e9*LY),
 ("edge","EDGE OF THE OBSERVABLE UNIVERSE","cmb",None,4.65e10*LY),
]
def fmt_time(s):
    D=86400.0; Y=D*365.25
    if s<120: return f"{s:.1f} SECONDS"
    if s<7200: return f"{s/60:.0f} MINUTES"
    if s<2*D: return f"{s/3600:.1f} HOURS"
    if s<Y: return f"{s/D:,.0f} DAYS"
    if s<10*Y: return f"{s/D:,.0f} DAYS ({s/Y:.1f} YEARS)"
    y=s/Y
    if y<1e6: return f"{y:,.0f} YEARS"
    if y<9.5e8: return f"{y/1e6:,.0f} MILLION YEARS"
    if y<1e12: return f"{y/1e9:,.1f} BILLION YEARS"
    if y<1e15: return f"{y/1e12:,.1f} TRILLION YEARS"
    return f"{y/1e15:,.1f} QUADRILLION YEARS"
def fmt_dist(m):
    if m<1e11: return f"{m/1000:,.0f} KM"
    if m<1e14: return f"{m/AU:,.2f} AU"
    if m<1.5e15:
        return f"{m/AU:,.0f} AU" if m<2.9e13 else f"{m/AU:,.0f} AU ({m/LY:.3f} LY)"
    ly=m/LY
    if ly<1e6: return f"{ly:,.1f} LIGHT YEARS" if ly<100 else f"{ly:,.0f} LIGHT YEARS"
    if ly<9.5e8: return f"{ly/1e6:,.1f} MILLION LIGHT YEARS"
    if ly<1e12: return f"{ly/1e9:,.1f} BILLION LIGHT YEARS"
    return f"{ly/1e12:,.2f} TRILLION LIGHT YEARS"
def table():
    out=[];tot=0
    for s in STOPS:
        sid,name,kind,leg=s[:4]
        if leg is None: leg=s[4]-tot
        tot+=leg
        out.append(dict(id=sid,name=name,kind=kind,leg_m=leg,tot_m=tot,leg_s=leg/V,tot_s=tot/V,light_s=tot/C,
            leg_dist=fmt_dist(leg),tot_dist=fmt_dist(tot),leg_time=fmt_time(leg/V),tot_time=fmt_time(tot/V),light_time=fmt_time(tot/C)))
    return out
if __name__=="__main__":
    for r in table(): print(f"{r['name']:34s} leg {r['leg_dist']:>26s} {r['leg_time']:>22s} | total {r['tot_dist']:>26s} {r['tot_time']:>24s} | light {r['light_time']}")
