// The homepage's schedule, read from scripts/homepage.json: the features
// that open the page and the dates they run, the occasions printed on the
// day, the close reading of the week, the study guides in the Study band and
// the settings of From the Library. See the "about" lines at the top of that
// file for how to change any of them.

const homepage = require('./homepage.json');

// In the shapes the calendar and close-reading rules take.
const calendar = { themes: homepage.features, notes: homepage.occasions };
const closeReadingPlan = { windows: homepage.closeReadings.windows, order: homepage.closeReadings.order };

module.exports = { homepage, calendar, closeReadingPlan };
