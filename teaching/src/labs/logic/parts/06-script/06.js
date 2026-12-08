const ph=(c,y)=>BigInt(CP.out(CP.decod(c).P,[y]));
const L=a=>a.join('\n');
const AL=['asg','U','mul','add'];
B.c_wpd.push(
 {t:'Z := φ<sub>X</sub>(W) · φ<sub>Y</sub>(W). Inputs: X and Y are codes of programs, W is the argument',in:['X','Y','W'],f:(x,y,w)=>ph(x,w)*ph(y,w),allow:AL,ins:[[c1,c2,3n],[c2,c3,5n],[c1,c1,0n]],ref:L(['begin','  Z:=U(X,W)*U(Y,W)','end']),note:'Universality macro, assignment and product allowed (Exercise I of the Fundamental Results sheet).'},
 {t:'Z := φ<sub>X</sub>(Y) + 1 (X is the code of a program)',in:['X','Y'],f:(x,y)=>ph(x,y)+1n,allow:AL,ins:[[c1,3n],[c2,4n],[c3,0n]],ref:L(['begin','  Z:=U(X,Y);','  Z:=succ(Z)','end']),note:'Use the Universality macro.'},
 {t:'Z := φ<sub>X</sub>(φ<sub>X</sub>(Y)) (apply the program of code X twice)',in:['X','Y'],f:(x,y)=>ph(x,ph(x,y)),allow:AL,ins:[[c2,3n],[c2,0n],[c1,5n],[c3,7n]],ref:L(['begin','  Z:=U(X,Y);','  Z:=U(X,Z)','end']),note:'Use the Universality macro twice.'},
 {t:'Z := φ<sub>X</sub>(W) + φ<sub>Y</sub>(W). Inputs: X and Y are codes, W is the argument',in:['X','Y','W'],f:(x,y,w)=>ph(x,w)+ph(y,w),allow:AL,ins:[[c1,c2,3n],[c2,c2,4n],[c3,c1,2n]],ref:L(['begin','  Z:=U(X,W)+U(Y,W)','end']),note:'Universality and + allowed.'});

/* ---- Exam from the Fundamental Results exercise sheet ---- */
const P=B.c_par,U=B.c_uns,E=(c,d)=>({c,d});
window.TEXAMS.push({id:'fr1',title:'Fundamental Results · exercise sheet',src:'University of Oviedo · Computability (parametrization, universality, unsolvability)',pen:0,qs:[
 {kind:'ex',pts:2,e:E('c_wpd',B.c_wpd[B.c_wpd.length-4]),sol:'Official: <code>begin X1:=U(X1,X3); X2:=U(X2,X3); X1:=X1*X2 end</code>.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[0]),sol:'Official: c) a = s¹₁(e, 2), since 3X = 6 gives X = 2.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[1]),sol:'Official: b) a = s¹₁(e, 5), since 2X = 10 gives X = 5.'},
 {kind:'ex',pts:1.5,e:E('c_par',P[2]),sol:'Official: a) a = s¹₁(e, 3).'},
 {kind:'ex',pts:1.5,e:E('c_par',P[3]),sol:'Official: d) fix X = 1 (m=1) and leave Y, Z free (n=2).'},
 {kind:'ex',pts:1.5,e:E('c_uns',U[U.length-1]),sol:'Official: b) U leaves in X the output of the program of code e applied to (a1,…,an).'}]});
})();

