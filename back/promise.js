const promise = new Promise((resolve, reject)=>{
    let success = true; // 작업이 성공했다고 가정
    if(success){
        resolve("작업 성공!");
    } else {
        reject("작업 실패!")
    }
});


promise
    .then(result => console.log(result)) // 작업이 성공했을 때 실행되는 부분 (resolve)
    .catch(error => console.log(error)) // 작업이 실패했을 때 실행되는 부분 (reject)
    .finally(()=> console.log("작업 종료")) // 무조건 실행 (생략 가능)