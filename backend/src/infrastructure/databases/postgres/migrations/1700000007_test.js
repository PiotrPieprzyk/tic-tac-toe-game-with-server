/**
 * Adds a CHECK constraint so a cell position is always 0-8 (a 3x3 board).
 *
 * Despite the "_test" name, this is a real schema migration. The name stays because node-pg-migrate tracks
 * applied migrations by file name: a rename would make it run again, and fail, on databases that already have it.
 */
exports.up = (pgm) => {
    pgm.addConstraint("cells", "cells_position_check", {
        check: "position >= 0 AND position < 9",
    });
};

exports.down = (pgm) => {
    pgm.dropConstraint("cells", "cells_position_check");
};
