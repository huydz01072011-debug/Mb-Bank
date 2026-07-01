const axios = require('axios');
const CryptoJS = require('crypto-js');
const readline = require('readline');

class MBBANK {
    constructor(user, password, deviceIdCommon_goc) {
        this.user = user;
        this.password = password;
        this.deviceIdCommon_goc = deviceIdCommon_goc;
    }

    // Hàm lấy lịch sử giao dịch CHUẨN NHẤT dựa trên request thành công
    async getTransactionHistory(user, session_id, deviceId, account, fromDate, toDate) {
        try {
            const url = 'https://online.mbbank.com.vn/api/retail-transactionms/transactionms/get-account-transaction-history';
            
            // Format ngày theo chuẩn DD/MM/YYYY
            const formatDate = (date) => {
                if (!date) return '';
                if (date instanceof Date) {
                    const d = String(date.getDate()).padStart(2, '0');
                    const m = String(date.getMonth() + 1).padStart(2, '0');
                    const y = date.getFullYear();
                    return `${d}/${m}/${y}`;
                }
                return date; // Nếu đã là string thì giữ nguyên
            };

            // HEADER CHUẨN từ request thành công
            const headers = {
                'Accept': 'application/json, text/plain, */*',
                'Accept-Encoding': 'gzip, deflate, br, zstd',
                'Accept-Language': 'vi,en-US;q=0.9,en;q=0.8',
                'app': 'MB_WEB',
                'Authorization': 'Basic RU1CUkVUQUlMV0VCOlNEMjM0ZGZnMzQlI0BGR0AzNHNmc2RmNDU4NDNm',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive',
                'Content-Type': 'application/json; charset=UTF-8',
                'Deviceid': deviceId,
                'elastic-apm-traceparent': `00-${this.generateRandomString(16)}-${this.generateRandomString(16)}-01`,
                'Host': 'online.mbbank.com.vn',
                'Origin': 'https://online.mbbank.com.vn',
                'Pragma': 'no-cache',
                'Referer': 'https://online.mbbank.com.vn/information-account/source-account',
                'refno': `${user}-${this.get_time_now()}-${Math.floor(Math.random() * 100000)}`,
                'sec-ch-ua': '"Not:A-Brand";v="99", "Google Chrome";v="145", "Chromium";v="145"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'same-origin',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
                'x-request-id': `${user}-${this.get_time_now()}-${Math.floor(Math.random() * 100000)}`
            };
            
            // DATA CHUẨN từ request thành công
            const data = {
                toDate: formatDate(toDate),
                accountNo: account,
                sessionId: session_id,
                fromDate: formatDate(fromDate),
                refNo: `${user}-${this.get_time_now()}-${Math.floor(Math.random() * 100000)}`,
                deviceIdCommon: deviceId
            };
            
            console.log('Đang gửi request lấy lịch sử giao dịch...');
            console.log(`Từ ngày: ${data.fromDate} Đến ngày: ${data.toDate}`);
            
            const response = await axios.post(url, data, { headers, timeout: 30000 });
            
            if (response.data && response.data.result) {
                if (response.data.result.message === 'Session Invalid') {
                    return { sessionInvalid: true, data: null };
                }
                if (response.data.result.message === 'Success' || response.data.result.ok === true) {
                    return { sessionInvalid: false, data: response.data };
                }
            }
            
            return { sessionInvalid: false, data: response.data };
            
        } catch (error) {
            console.log('Lỗi lấy lịch sử giao dịch:', error.message);
            if (error.response) {
                if (error.response.data && error.response.data.result && 
                    error.response.data.result.message === 'Session Invalid') {
                    return { sessionInvalid: true, data: null };
                }
            }
            return { sessionInvalid: false, data: null };
        }
    }

    // Hàm lấy lịch sử theo số ngày (sử dụng hàm trên)
    async get_lsgd(user, session_id, deviceId, account, day) {
        const now = new Date();
        const fromDate = new Date(now);
        fromDate.setDate(fromDate.getDate() - day);
        
        return this.getTransactionHistory(user, session_id, deviceId, account, fromDate, now);
    }

    async get_lsgd_2(user, session_id, deviceId, account, day) {
        return this.get_lsgd(user, session_id, deviceId, account, day);
    }

    // Hàm lấy lịch sử theo tháng cụ thể
    async getTransactionHistoryByMonth(user, session_id, deviceId, account, month, year) {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0); // Ngày cuối cùng của tháng
        
        return this.getTransactionHistory(user, session_id, deviceId, account, startDate, endDate);
    }

    async get_balance(account, session_id, deviceId) {
        try {
            const url = 'https://online.mbbank.com.vn/retail-web-accountms/getBalance';
            const headers = {
                'Accept': 'application/json, text/plain, */*',
                'Accept-Encoding': 'gzip, deflate, br',
                'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
                'Authorization': 'Basic QURNSU46QURNSU4=',
                'Connection': 'keep-alive',
                'Content-Type': 'application/json; charset=UTF-8',
                'Host': 'online.mbbank.com.vn',
                'Origin': 'https://online.mbbank.com.vn',
                'Referer': 'https://online.mbbank.com.vn/information-account/source-account',
                'sec-ch-ua': '"Chromium";v="104", " Not A;Brand";v="99", "Google Chrome";v="104"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Windows"',
                'Sec-Fetch-Dest': 'empty',
                'Sec-Fetch-Mode': 'cors',
                'Sec-Fetch-Site': 'same-origin',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36',
                'X-Request-Id': `${account}-${this.get_time_now()}`,
                'app': 'MB_WEB'
            };
            const data = {
                refNo: `${account}-${this.get_time_now()}`,
                sessionId: session_id,
                deviceIdCommon: deviceId
            };
            const response = await axios.post(url, data, { headers, timeout: 10000 });
            
            if (response.data && response.data.result) {
                if (response.data.result.message === 'Session invalid') {
                    return { sessionInvalid: true, data: null };
                }
            }
            
            return { sessionInvalid: false, data: response.data };
        } catch (error) {
            console.log('Lỗi lấy số dư:', error.message);
            return { sessionInvalid: false, data: null };
        }
    }

    async login(captchaText) {
        try {
            const url = 'https://online.mbbank.com.vn/api/retail_web/internetbanking/v2.0/doLogin';
            const headers = {
                'Cache-Control': 'no-cache',
                'Accept': 'application/json, text/plain, */*',
                'Authorization': 'Basic RU1CUkVUQUlMV0VCOlNEMjM0ZGZnMzQlI0BGR0AzNHNmc2RmNDU4NDNm',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
                'Origin': 'https://online.mbbank.com.vn',
                'Referer': 'https://online.mbbank.com.vn/',
                'Content-Type': 'application/json; charset=UTF-8',
                'app': 'MB_WEB',
            };
            const param = {
                userId: this.user,
                password: CryptoJS.MD5(this.password).toString(),
                captcha: captchaText,
                ibAuthen2faString: 'c7a1beebb9400375bb187daa33de9659',
                sessionId: null,
                refNo: this.get_time_now(),
                deviceIdCommon: this.deviceIdCommon_goc,
            };
            
            const encrypted_param = await this.encrypt_data(param);
            
            if (!encrypted_param) {
                console.log('Mã hóa thất bại');
                return null;
            }
            
            const response = await axios.post(url, encrypted_param, { headers, timeout: 30000 });
            return response.data;
        } catch (error) {
            console.log('Lỗi đăng nhập:', error.message);
            return null;
        }
    }

    async encrypt_data(data) {
        try {
            const response = await axios.post('https://mbcrypt1.pay2world.vip/encrypt', data, { timeout: 10000 });
            return response.data;
        } catch (error) {
            console.log('Lỗi encrypt:', error.message);
            return null;
        }
    }

    async get_captcha() {
        try {
            const url = 'https://online.mbbank.com.vn/retail-web-internetbankingms/getCaptchaImage';
            const headers = {
                'Accept': 'application/json, text/plain, */*',
                'Authorization': 'Basic QURNSU46QURNSU4=',
                'Content-Type': 'application/json; charset=UTF-8',
                'Origin': 'https://online.mbbank.com.vn',
                'Referer': 'https://online.mbbank.com.vn/pl/login?logout=1',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36',
                'app': 'MB_WEB'
            };
            const data = {
                refNo: this.get_time_now(),
                deviceIdCommon: this.deviceIdCommon_goc,
                sessionId: ''
            };
            const response = await axios.post(url, data, { headers, timeout: 10000 });
            return response.data;
        } catch (error) {
            console.log('Lỗi get captcha:', error.message);
            return null;
        }
    }

    async bypass_captcha_stc(key_captcha) {
        try {
            const get_captcha = await this.get_captcha();
            
            if (!get_captcha || !get_captcha.imageString) {
                console.log('Không lấy được captcha');
                return null;
            }
            
            const img_base64 = get_captcha.imageString;

            try {
                const formData = new URLSearchParams();
                formData.append('api_key', key_captcha);
                formData.append('img_base64', img_base64);

                const response = await axios.post('https://ecaptcha.sieuthicode.net/api/captcha/mbbank', 
                    formData.toString(),
                    {
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        timeout: 10000
                    }
                );
                
                if (response.data && response.data.status === true && response.data.data && response.data.data.captcha) {
                    return response.data.data.captcha;
                }
            } catch (error) {
                console.log('Service captcha lỗi:', error.message);
            }
            
            return null;
            
        } catch (error) {
            console.log('Lỗi captcha:', error.message);
            return null;
        }
    }

    async manualCaptcha() {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        return new Promise((resolve) => {
            console.log('\n=== NHẬP CAPTCHA THỦ CÔNG ===');
            rl.question('Nhập captcha: ', (captcha) => {
                rl.close();
                resolve(captcha.trim());
            });
        });
    }

    get_time_now() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    generateRandomString(length = 16) {
        const chars = '0123456789abcdef';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars[Math.floor(Math.random() * chars.length)];
        }
        return result;
    }

    get_time_request() {
        const d = new Date();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        const day = d.getFullYear() + 
                   String(d.getMonth() + 1).padStart(2, '0') + 
                   String(d.getDate()).padStart(2, '0');
        return day + hours + minutes + seconds;
    }

    generateImei() {
        return `${this.generateRandomString(8)}-${this.generateRandomString(4)}-${this.generateRandomString(4)}-${this.generateRandomString(4)}-${this.get_time_request()}`;
    }
}

// Hàm format lịch sử giao dịch giống PHP
function formatTransactionList(transactionHistoryList) {
    if (!transactionHistoryList || !Array.isArray(transactionHistoryList)) {
        return [];
    }
    
    return transactionHistoryList.map(transaction => ({
        refNo: transaction.refNo || '',
        postingDate: transaction.postingDate || '',
        transactionDate: transaction.transactionDate || '',
        accountNo: transaction.accountNo || '',
        creditAmount: transaction.creditAmount || 0,
        debitAmount: transaction.debitAmount || 0,
        currency: transaction.currency || 'VND',
        description: transaction.description || '',
        availableBalance: transaction.availableBalance || 0,
        beneficiaryAccount: transaction.beneficiaryAccount || '',
        benAccountNo: transaction.benAccountNo || '',
        benAccountName: transaction.benAccountName || '',
        bankName: transaction.bankName || ''
    }));
}

// Hàm test chính
async function testMBBank() {
    try {
        console.log('BẮT ĐẦU TEST MB BANK');
        console.log('=====================');
        
        // THÔNG TIN ĐĂNG NHẬP - THAY ĐỔI THEO TÀI KHOẢN CỦA MÀY
        const USERNAME = '0933817010';      // Số điện thoại đăng nhập
        const PASSWORD = 'GiaHuy2011@';       // Mật khẩu
        const KEY_CAPTCHA = '1d6d3d6aee0d336066d1ad57781c2850'; // Key captcha từ sieuthicode
        
        // Tạo deviceId mới
        const tempMB = new MBBANK('temp', 'temp', 'temp');
        const deviceId = tempMB.generateImei();
        console.log('Device ID:', deviceId);
        
        // Khởi tạo
        const mb = new MBBANK(USERNAME, PASSWORD, deviceId);
        
        // Lấy captcha
        console.log('\n1. ĐANG LẤY CAPTCHA...');
        let captcha = await mb.bypass_captcha_stc(KEY_CAPTCHA);
        
        // Nếu không tự động được thì nhập thủ công
        if (!captcha) {
            console.log('Không tự động lấy được captcha, chuyển sang nhập thủ công');
            const get_captcha = await mb.get_captcha();
            if (get_captcha && get_captcha.imageString) {
                console.log('ImageString base64:', get_captcha.imageString);
                console.log('Vào https://www.base64decode.org/ để decode ảnh');
            }
            captcha = await mb.manualCaptcha();
        }
        
        console.log('Captcha:', captcha);
        
        // Đăng nhập
        console.log('\n2. ĐANG ĐĂNG NHẬP...');
        const loginResult = await mb.login(captcha);
        
        if (!loginResult) {
            console.log('Đăng nhập thất bại');
            return;
        }
        
        if (loginResult.result) {
            if (loginResult.result.message === 'Capcha code is invalid') {
                console.log('Captcha không chính xác');
                return;
            }
            if (loginResult.result.message === 'Customer is invalid') {
                console.log('Thông tin đăng nhập không chính xác');
                return;
            }
        }
        
        console.log('Đăng nhập thành công!');
        console.log('Session ID:', loginResult.sessionId);
        console.log('Tên:', loginResult.cust?.nm);
        
        // Lấy số tài khoản từ response
        let accountNo = '';
        
        // Cách 1: Lấy từ acct_list
        if (loginResult.acct_list) {
            const acctKeys = Object.keys(loginResult.acct_list);
            if (acctKeys.length > 0) {
                accountNo = acctKeys[0];
            }
        }
        
        // Cách 2: Lấy từ cust.chrgAcctCd
        if (!accountNo && loginResult.cust && loginResult.cust.chrgAcctCd) {
            accountNo = loginResult.cust.chrgAcctCd;
        }
        
        console.log('Số tài khoản:', accountNo);
        
        if (!accountNo) {
            console.log('Không lấy được số tài khoản');
            return;
        }
        
        // Lấy số dư
        console.log('\n3. ĐANG LẤY SỐ DƯ...');
        const balanceResult = await mb.get_balance(accountNo, loginResult.sessionId, deviceId);
        
        if (balanceResult.data && balanceResult.data.acct_list) {
            const mainAccount = balanceResult.data.acct_list.find(acc => acc.acctNo === accountNo);
            console.log(`Số dư: ${mainAccount?.currentBalance || 0} VND`);
        }
        
        // Lấy lịch sử giao dịch - Cách 1: Theo số ngày
        console.log('\n4.1. ĐANG LẤY LỊCH SỬ GIAO DỊCH 30 NGÀY...');
        const historyByDays = await mb.get_lsgd(
            accountNo,
            loginResult.sessionId,
            deviceId,
            accountNo,
            30
        );
        
        if (historyByDays.data && historyByDays.data.result && historyByDays.data.result.message === 'Success') {
            console.log(`Tìm thấy ${historyByDays.data.transactionHistoryList?.length || 0} giao dịch`);
        }
        
        // Lấy lịch sử giao dịch - Cách 2: Theo tháng cụ thể (giống request thành công)
        console.log('\n4.2. ĐANG LẤY LỊCH SỬ GIAO DỊCH THÁNG 02/2026...');
        const historyByMonth = await mb.getTransactionHistory(
            accountNo,
            loginResult.sessionId,
            deviceId,
            accountNo,
            '01/02/2026',
            '28/02/2026'
        );
        
        if (historyByMonth.data && historyByMonth.data.result && historyByMonth.data.result.message === 'Success') {
            console.log('Lấy lịch sử thành công!');
            
            if (historyByMonth.data.transactionHistoryList && historyByMonth.data.transactionHistoryList.length > 0) {
                console.log(`Tổng số giao dịch: ${historyByMonth.data.transactionHistoryList.length}`);
                
                // Format giống PHP
                const tranList = formatTransactionList(historyByMonth.data.transactionHistoryList);
                
                console.log('\nDANH SÁCH GIAO DỊCH (format PHP):');
                console.log(JSON.stringify(tranList.slice(0, 3), null, 2)); // Chỉ hiện 3 giao dịch đầu
                
                // Thống kê
                let totalCredit = 0;
                let totalDebit = 0;
                tranList.forEach(t => {
                    totalCredit += parseFloat(t.creditAmount) || 0;
                    totalDebit += parseFloat(t.debitAmount) || 0;
                });
                
                console.log('\nTHỐNG KÊ THÁNG 02/2026:');
                console.log(`Tổng tiền nhận: ${totalCredit.toLocaleString()} VND`);
                console.log(`Tổng tiền chi: ${totalDebit.toLocaleString()} VND`);
                
                // Hiển thị 5 giao dịch gần nhất
                console.log('\n5 GIAO DỊCH GẦN NHẤT:');
                tranList.slice(0, 5).forEach((t, index) => {
                    const amount = t.creditAmount > 0 ? `+${t.creditAmount}` : `-${t.debitAmount}`;
                    console.log(`${index + 1}. ${t.postingDate} | ${amount} VND | ${t.description.substring(0, 50)}`);
                });
            } else {
                console.log('Không có giao dịch nào trong tháng 02/2026');
            }
        } else {
            console.log('Lỗi lấy lịch sử giao dịch:', historyByMonth.data);
        }
        
        console.log('\n=== TEST HOÀN TẤT ===');
        
    } catch (error) {
        console.log('LỖI:', error.message);
    }
}

// Hàm lấy lịch sử giao dịch để tích hợp vào API
async function getTransactionHistoryAPI(phone, password, accountNo, sessionId, deviceId, key_captcha, fromDate, toDate) {
    const mb = new MBBANK(phone, password, deviceId || 'temp');
    
    // Nếu có sessionId và deviceId thì thử lấy trước
    if (sessionId && deviceId && deviceId !== 'temp') {
        const result = await mb.getTransactionHistory(accountNo, sessionId, deviceId, accountNo, fromDate, toDate);
        
        if (result.data && result.data.result && result.data.result.message === 'Success') {
            return {
                status: 'success',
                message: 'Thành công',
                data: result.data,
                sessionId: sessionId,
                deviceId: deviceId
            };
        }
    }
    
    // Nếu không có session hoặc session hết hạn, đăng nhập lại
    console.log('Đang đăng nhập lại để lấy session mới...');
    
    // Tạo deviceId mới nếu cần
    const newDeviceId = deviceId && deviceId !== 'temp' ? deviceId : mb.generateImei();
    mb.deviceIdCommon_goc = newDeviceId;
    
    // Lấy captcha
    const captcha = await mb.bypass_captcha_stc(key_captcha);
    if (!captcha) {
        return { status: 'error', msg: 'Không lấy được captcha' };
    }
    
    // Đăng nhập
    const loginResult = await mb.login(captcha);
    if (!loginResult) {
        return { status: 'error', msg: 'Đăng nhập thất bại' };
    }
    
    if (loginResult.result) {
        if (loginResult.result.message === 'Capcha code is invalid') {
            return { status: 'error', msg: 'Captcha không chính xác' };
        }
        if (loginResult.result.message === 'Customer is invalid') {
            return { status: 'error', msg: 'Thông tin đăng nhập không chính xác' };
        }
    }
    
    // Lấy số tài khoản nếu chưa có
    let accNo = accountNo;
    if (!accNo && loginResult.acct_list) {
        const acctKeys = Object.keys(loginResult.acct_list);
        if (acctKeys.length > 0) {
            accNo = acctKeys[0];
        }
    }
    
    if (!accNo && loginResult.cust && loginResult.cust.chrgAcctCd) {
        accNo = loginResult.cust.chrgAcctCd;
    }
    
    if (!accNo) {
        return { status: 'error', msg: 'Không xác định được số tài khoản' };
    }
    
    // Lấy lịch sử với session mới
    const result = await mb.getTransactionHistory(accNo, loginResult.sessionId, newDeviceId, accNo, fromDate, toDate);
    
    if (result.data && result.data.result && result.data.result.message === 'Success') {
        return {
            status: 'success',
            message: 'Thành công',
            data: result.data,
            sessionId: loginResult.sessionId,
            deviceId: newDeviceId,
            accountName: loginResult.cust ? loginResult.cust.nm : ''
        };
    }
    
    return { status: 'error', msg: 'Không thể lấy lịch sử giao dịch' };
}

// Chạy test nếu file được gọi trực tiếp
if (require.main === module) {
    testMBBank();
}

module.exports = {
    MBBANK,
    getTransactionHistoryAPI,
    formatTransactionList
};