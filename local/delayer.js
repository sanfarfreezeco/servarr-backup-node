function delayer(time, delay) {
    const timeFet = (time + (delay * 60000));
    const times = new Date(timeFet);
    const timeRes = {
        minute: times.getMinutes(),
        hour: times.getHours(),
    };

    return timeRes;
}

module.exports = delayer;