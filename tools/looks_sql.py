"""Writes the cartel looks from data/looks.js into server/setup.sql, so prices are the same on both sides."""
import json,subprocess,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
L=json.loads(subprocess.check_output(['node','-e',"const vm=require('vm'),c={};vm.createContext(c);vm.runInContext(require('fs').readFileSync('data/looks.js','utf8'),c);console.log(JSON.stringify(vm.runInContext('CRESTS.map(x=>[\"crest\",x[0],x[3],x[4]]).concat(TAGS.map(x=>[\"tag\",x[0],x[3],x[4]]))',c)))"],cwd=R))
p=os.path.join(R,'server','setup.sql');s=open(p).read();v=",\n".join("  ('%s','%s',%d,%d)"%tuple(x) for x in L)
s=re.sub(r"(insert into public\.dw_looks\(kind, id, price, league\) values\n).*?(\non conflict)",lambda m:m.group(1)+v+m.group(2),s,flags=re.S);open(p,'w').write(s);print(len(L),'looks')
