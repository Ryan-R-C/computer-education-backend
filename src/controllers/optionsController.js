import options from "../models/Option.js";

class OptionController {
  static listOptions = async (req, res) => {
    try {
      const result = await options.find(req.query);
      res.status(200).json(result);
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static listOptionById = async (req, res) => {
    try {
      const result = await options.findById(req.params.id);
      res.status(200).send(result);
    } catch (err) {
      res.status(400).send({message: `${err.message} - Id not not localized.`});
    }
  }

  static createOption = async (req, res) => {
    const option = new options(req.body);

    try {
      await option.save();
      res.status(201).send(option.toJSON());
    } catch (err) {
      res.status(500).send({message: `${err.message} - faild to create option.`});
    }
  }

  static updateOption = async (req, res) => {
    try {
      await options.findByIdAndUpdate(req.params.id, {$set: req.body});
      res.status(200).send({message: 'Option updated successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }

  static deleteOption = async (req, res) => {
    try {
      await options.findByIdAndDelete(req.params.id);
      res.status(200).send({message: 'Option deleted successfully'});
    } catch (err) {
      res.status(500).send({message: err.message});
    }
  }
}

export default OptionController
