'use strict';
const repository='lambily555/galaxy-earth';
module.exports=async(fetch,current)=>{
 const response=await fetch('https://api.github.com/repos/'+repository+'/releases/latest',{signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('GitHub HTTP '+response.status);
 const release=await response.json();
 const version=/^v?(\d+)\.(\d+)\.(\d+)$/;
 const local=version.exec(current),remote=version.exec(release.tag_name);
 if(!local||!remote||release.draft||release.prerelease)return null;
 const difference=remote.slice(1).map((value,index)=>Number(value)-Number(local[index+1])).find(Boolean);
 if(!(difference>0)||!release.assets?.some(asset=>asset.name.endsWith('.exe')||asset.name.endsWith('-win32-x64.zip')))return null;
 return {tag:release.tag_name,url:'https://github.com/'+repository+'/releases/tag/'+release.tag_name};
};
