declare module "nodemailer" {
  export function createTransport(options: object): {
    sendMail(message: object): Promise<unknown>;
  };
}
