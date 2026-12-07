s=open('/mnt/user-data/uploads/logic.html').read()
js=open('core.js').read()+'\n'+open('ui1.js').read()+'\n'+open('ui2.js').read()+'\n'+open('ui3.js').read()+'\n'+open('ui4.js').read()+'\n'+open('ui5.js').read()+'\n'+open('ui6.js').read()+'\n'+open('ui7.js').read()+'\n'+open('ui8.js').read()+'\n'+open('ui9.js').read()+'\n'+open('ui10.js').read()+'\n'+open('ui11.js').read()+'\n'+open('ui12.js').read()+'\n'+open('ui13.js').read()
assert '</script' not in js
marker='<a id="mpback"'
assert s.count(marker)==1
out=s.replace(marker,'<script>\n'+js+'\n</script>\n'+marker)
open('logic_new.html','w').write(out)
print(len(out))
