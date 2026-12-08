'use strict';
const path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const chapters=require(path.join(root,'beginner-intro.js'));
const output={...require('./daily-plan.cjs'),provinceId:1,region:'北京',title:'北京 · W3 Output：文字、换行与数字输出'};
const order=[6,7,...Array.from({length:31},(_,i)=>i+8)];
const plans=[output,...order.map((chapter,i)=>{
 const c=chapters[chapter],provinceId=i+2;
 return {id:'W3-DAY-'+String(provinceId).padStart(2,'0'),date:'按学习次序推进',provinceId,chapter,title:'第'+provinceId+'份 · '+c.title,minutes:'20～30分钟',goal:'围绕本章W3教材完成阅读、代码练习及解释，不把阅读当作掌握。',steps:['先读本章W3正文及侧栏子章节；章节较长可分次完成，同一省市保留同一份任务。','结合App原创中文指引解释新写法，再完成下面的练习。','先预测、再运行，保留自己的答案与查阅情况；提交聊天批改。'],links:[{label:c.title,key:c.source}],questions:[{id:'Q1',kind:'text',text:'读完本章及其子章节，用自己的话解释本章要解决什么问题，记录一个仍不理解的写法。',check:'围绕本章知识回答；不要求提前使用后续章节。'},{id:'Q2',kind:'code',text:'在本章W3例子中选择一个已读懂的例子，按原功能自己写出并运行；再只修改一个与本章相关的值或写法，运行比较。把原版与修改版都保留。',check:'注明参考的例子与修改点，能解释结果变化；先让教练讲解未学写法。'},{id:'Q3',kind:'text',text:'记录上题原版与修改版的输出，解释为何改变或保持不变；注明是否看过参考答案。',check:'能把所学语法与结果对应；运行成功不等于独立掌握。'}],finish:'本章阅读、实际代码和解释均有记录，交教练核对；不按自然日自动判完成。',next:'核对当前任务后，按W3顺序前往下一个省市。旧业务补充只在本章知识足够时选做。'};
})];
Object.assign(plans[1],{date:'2026-11-23',title:'天津 · W3 Comments：注释',goal:'认识#注释，区分说明文字、被注释的代码与字符串中的#。',questions:[
 {id:'Q1',kind:'text',text:'先不运行，预测以下代码的完整输出，并解释哪些内容不会执行：\n# print("开始学习")\nprint("Python")\nprint(18 + 2)  # 计算结果',check:'写出两行实际输出，并解释#的范围。'},
 {id:'Q2',kind:'code',text:'写一行注释“显示加购人数”，下一行输出304；再在输出代码后追加注释“当天人数”。',check:'独占行注释和行尾注释都有，结果仅一行304；只使用已学print和注释。'},
 {id:'Q3',kind:'code',text:'保留两条print，分别输出“浏览人数”和“加购人数”，用#临时停用第一条。',check:'原代码保留，运行只输出加购人数。'},
 {id:'Q4',kind:'text',text:'print("# 加购人数")中的#会让代码不执行吗？解释原因。',check:'区分引号里的普通文字与引号外的注释。'}],next:'北京Output原答案与批改保留待订正；天津注释核对后进入河北Variables，不自动认定前章掌握。'});
plans[2].title='河北 · W3 Variables：变量';
plans[2].goal='河北分次学习变量：当前只巩固创建、赋值、重新赋值和输出；已交答案及批改保留。';
plans[2].steps=['本次只回看W3 Variables主页面里创建变量、重新赋值与输出的例子；不要求一次阅读全部子章节。','已提交的函数/global例子保留作后续资料，今天不要求重写；先看教练批改，明确缩进问题。','后续依次学习变量名、多值赋值、输出变量，再补函数前置知识后讲全局变量；同一河北任务可分多次完成。'];
plans[2].finish='分次核对本章各部分；今天完成基础赋值练习即可收工，河北整章不提前标完成。';
Object.assign(plans[3],{date:'2026-11-25',title:'山西 · W3 Data Types：数据类型',goal:'阅读W3 Data Types，认识类型分类，重点区分str、int、float、bool并用type检查。',steps:['5分钟收尾：河北变量阅读按用户自报已完成；global缩进尚未收到订正，回河北Q2修复后运行，不重做全章。','10分钟阅读W3 Data Types整页：先认识所有类型分类与示例；重点理解type()、按值确定类型和显式类型构造。列表等容器本章先认识，具体操作留到对应章节。','10～15分钟完成以下题目，先预测再运行，将结果与思路留在App。'],questions:[
{id:'Q1',kind:'text',text:'先预测304、"304"、1.90、True四个值的数据类型，再说明304与"304"的区别。',check:'区分整数、字符串、浮点数、布尔值；True不加引号，类型名可查W3。'},
{id:'Q2',kind:'code',text:'创建cart_users=304、label="加购人数"、avg_cart=1.90、has_cart=True，分别用print(type(变量名))输出四个变量的类型。',check:'提交完整代码，运行后保留四个类型结果；type()用于查看类型，print()用于显示。'},
{id:'Q3',kind:'text',text:'先执行x=304，再执行x="304"，两次type(x)分别是什么？为什么变量名没变，类型却能改变？',check:'结合重新赋值说明当前值决定类型，不把引号里的数字当数值。'},
{id:'Q4',kind:'text',text:'从本页选择两种其他类型，分别写出类型名、W3示例的值，并用自己的话说明它存的是什么。注明查阅情况；本题不要求学习容器的方法。',check:'与本章类型表对应，例子和解释一致；有疑问直接记录供讲解。'}],finish:'四题经批改后标记本地域完成并变色；读完与独立掌握分别记录。',next:'本章核对后按W3继续Python Numbers；河北仅保留一处global缩进订正待核对，不重复整章。'});
Object.assign(plans[4],{date:'2026-11-27',title:'江苏 · W3 Numbers：数字',minutes:'25～35分钟',goal:'认识int、float、complex，理解科学计数法和数字类型转换，并运行教材随机数例子。',steps:['5分钟复习上一章：304、304.0和"304"的类型。','10～15分钟阅读W3 Numbers整页，依次看Int、Float、Complex、Type Conversion和Random Number；中文提示见题目。','10～15分钟先预测再运行以下题目，保留原预测、实际输出和查阅情况。'],questions:[
{id:'Q1',kind:'text',text:'判断-12、12.0、35e3、3+5j的类型，并说明35e3代表什么数。提示：e表示乘以10的某个次方，j是虚数单位的Python写法。',check:'区分int、float、complex，不把12.0当int或35e3当文字。'},
{id:'Q2',kind:'code',text:'创建count=304、average=1.9、z=3+5j，分别输出它们的值及type。可用print(count, type(count))的形式。',check:'完整代码及三种数字类型均有输出，不要求复数运算。'},
{id:'Q3',kind:'code',text:'先在注释中预测float(304)、int(1.9)、int(-1.9)、complex(304)的结果，再分别用print运行，保留预测与实际结果。说明int转换与四舍五入是否一样。',check:'整数转换向0截断；float与complex转换后类型变化；只讲数字间转换，字符串转换在后续Casting学习。'},
{id:'Q4',kind:'code',text:'阅读并运行W3最后的随机数例子：\nimport random\nprint(random.randrange(1, 10))\n运行两次，把两次结果写在注释中，并说明能否得到10。提示：import引入工具；randrange从指定整数范围随机选一个，右端点不包含。',check:'两次结果都在1至9之间；可以重复，不要求两个数必须不同；明确不包含10。'}],finish:'完成题目并解释关键区别，交教练批改；通过后江苏显示完成并变色。',next:'下一份按W3顺序学习Casting（类型转换）。'});
const fs=require('node:fs');
const regionNames=new Map([...fs.readFileSync(path.join(root,'geography.js'),'utf8').matchAll(/"id":(\d+),"name":"([^"]+)"/g)].map(m=>[Number(m[1]),m[2]]));
for(const plan of plans){const region=regionNames.get(plan.provinceId);if(!region)throw Error('每日课程地域不存在：'+plan.provinceId);plan.title=region+' · '+plan.title.replace(/^[^·]+ · /,'');plan.region=region;}
module.exports={plans,currentId:plans[0].id};
