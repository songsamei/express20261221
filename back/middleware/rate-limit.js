const rateLimitStore = new Map();

const limiter = (maxRequests, ms) => {
    return (req, res, next) => {
        const ip = req.ip;
        const now = Date.now();

        const record = rateLimitStore.get(ip);
        
        if(!record || now > record.resetTime){
            rateLimitStore.set(ip, {count : 1, resetTime : now + ms})
            return next();
        }
        
        record.count++;
        if(record.count > maxRequests){
            const retryTime = Math.ceil((record.resetTime - now) / 1000)
            return res.status(429).json({
                success : false,
                message : "요청 횟수를 초과했습니다.\n" + retryTime + "초 뒤에 다시 시도해주세요."

            });
        }

        next();

    }
}

module.exports = limiter;