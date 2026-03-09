const UsersRepository = require("./usersRepository");

module.exports = {
  getAllUsers: (callback) => {
    UsersRepository.getAllUsers((err, result) => {
      callback(err, result ? result.data : null);
    });
  },
  getUsersByEmail: (email, callback) => {
    UsersRepository.getUsersByEmail(email, (err, result) => {
      callback(err, result ? result.data : null);
    });
  }
};