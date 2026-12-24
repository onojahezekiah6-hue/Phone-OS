function calc(){
    let inputone = document.getElementById('input1').value;
    let inputtwo = document.getElementById('input2').value;
    let operation = document.getElementById('opt').value;

    if (operation == '+') {
        let ans = Number(inputone) + Number(inputtwo);
        document.getElementById('display').innerText = ans
    }
    else if (operation == '-') {
        let ans = Number(inputone) - Number(inputtwo);
        document.getElementById('display').innerText = ans
    }
    else if (operation == 'x') {
        let ans = Number(inputone) * Number(inputtwo);
        document.getElementById('display').innerText = ans
    }
    else if (operation == '÷') {
        let ans = Number(inputone) / Number(inputtwo);
        document.getElementById('display').innerText = ans
    }
    else {
        alert('invalid input')
    }
}
function typeplus(){
    document.getElementById('opt').value = '+'
    document.getElementById('status').innerHTML = 'input2'
}
function typeminus(){
    document.getElementById('opt').value = '-'
    document.getElementById('status').innerHTML = 'input2'
}
function typemultiply(){
    document.getElementById('opt').value = 'x'
    document.getElementById('status').innerHTML = 'input2'
}
function typedivide(){
    document.getElementById('opt').value = '÷'
    document.getElementById('status').innerHTML = 'input2'
}
function typenine(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '9'
    }
    else{
        document.getElementById('input2').value += '9'
    } 
}
function typeeight(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '8'
    }
    else{
        document.getElementById('input2').value += '8'
    } 
}
function typeseven(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '7'
    }
    else{
        document.getElementById('input2').value += '7'
    } 
}
function typesix(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '6'
    }
    else{
        document.getElementById('input2').value += '6'
    } 
}
function typefive(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '5'
    }
    else{
        document.getElementById('input2').value += '5'
    } 
}
function typefour(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '4'
    }
    else{
        document.getElementById('input2').value += '4'
    } 
}
function typethree(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '3'
    }
    else{
        document.getElementById('input2').value += '3'
    } 
}
function typetwo(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '2'
    }
    else{
        document.getElementById('input2').value += '2'
    } 
}
function typeone(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '1'
    }
    else{
        document.getElementById('input2').value += '1'
    } 
}
function typezero(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '0'
    }
    else{
        document.getElementById('input2').value += '0'
    } 
}
function typedzero(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '00'
    }
    else{
        document.getElementById('input2').value += '00'
    } 
}
function typedot(){
    let status = document.getElementById('status').innerHTML;

    if(status == 'input1'){
        document.getElementById('input1').value += '.'
    }
    else{
        document.getElementById('input2').value += '.'
    } 
}
function typeclear(){
    document.getElementById('input1').value = '';
    document.getElementById('opt').value = '';
    document.getElementById('input2').value = '';
    document.getElementById('display').innerText = '';
    document.getElementById('status').innerHTML = 'input1'
}
