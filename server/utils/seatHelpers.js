const Seat = require('../models/Seat');
const Show = require('../models/Show');

const ROW_LETTERS = 'ABCDEFGHIJKLMNOP'.split('');

const generateSeatsForShow = async (show, screen, preBookedRatio = 0) => {
  const rows = screen?.rows || 10;
  const cols = screen?.cols || 14;
  const vipRows = screen?.vipRows || ['I', 'J'];
  const premiumRows = screen?.premiumRows || ['F', 'G', 'H'];

  const docs = [];
  for (let r = 0; r < rows; r++) {
    const rowLetter = ROW_LETTERS[r];
    let tier = 'standard';
    let price = show.pricing?.standard ?? 240;

    if (vipRows.includes(rowLetter) || r >= rows - 2) {
      tier = 'vip';
      price = show.pricing?.vip ?? 580;
    } else if (premiumRows.includes(rowLetter) || r >= Math.floor(rows / 2)) {
      tier = 'premium';
      price = show.pricing?.premium ?? 360;
    }

    for (let c = 1; c <= cols; c++) {
      // Leave small natural aisle spacing visually on front-most corners in client; store full valid grid here
      const shouldPreBook = preBookedRatio > 0 && Math.random() < preBookedRatio;
      docs.push({
        showId: show._id,
        seatId: `${rowLetter}${c}`,
        row: rowLetter,
        col: c,
        tier,
        price,
        status: shouldPreBook ? 'booked' : 'available',
      });
    }
  }

  if (docs.length > 0) {
    await Seat.insertMany(docs, { ordered: false }).catch(() => {});
  }

  const bookedCount = docs.filter((d) => d.status === 'booked').length;
  await Show.findByIdAndUpdate(show._id, {
    totalSeats: docs.length,
    bookedSeatsCount: bookedCount,
  });

  return docs;
};

const releaseExpiredLocks = async (showId = null) => {
  const filter = {
    status: 'locked',
    lockedUntil: { $lt: new Date() },
  };
  if (showId) filter.showId = showId;
  await Seat.updateMany(filter, {
    $set: { status: 'available', lockedBy: null, lockedUntil: null },
  });
};

module.exports = { generateSeatsForShow, releaseExpiredLocks, ROW_LETTERS };
