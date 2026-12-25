'use strict';

// Decision 0054, "fix before live": the admin form sends one id per refund it
// means to make. Unique, so a resubmit after a lost response finds the refund
// already recorded instead of creating a second one. NULL for refunds made
// before this column existed.
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('refunds', 'client_request_id', {
      type: Sequelize.UUID,
      allowNull: true,
      unique: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('refunds', 'client_request_id');
  },
};
