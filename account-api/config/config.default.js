/* eslint valid-jsdoc: "off" */
"use strict";
const { secret, inviteCode } = require("../config.json");

/**
 * @param {Egg.EggAppInfo} appInfo app info
 */
module.exports = (appInfo) => {
  /**
   * built-in config
   * @type {Egg.EggAppConfig}
   **/
  const config = (exports = {});

  // use for cookie sign key, should change to your own and keep security
  config.keys = appInfo.name + "_1697006684918_8846";

  // add your middleware config here
  config.middleware = ["csrfDefense", "robot", "rateLimit"];

  config.robot = {
    ua: [
      /Baiduspider/i,
      /360Spider/i,
      /Bytespider/i,
      /Sogou\s?web\s?spider/i,
      /Sogou\s?inst\s?spider/i,
      /Sogou\s?spider/i,
      /Sogou\s?wap\s?spider/i,
      /Googlebot/i,
    ],
  };

  // 访问限频（账单页一次加载/刷新可能触发多个接口，不宜设太低）
  config.rateLimit = {
    limit: 120, // 每个 IP 在 interval 秒内的最大请求数
    interval: 60, // 时间窗口（秒）
  };

  // token配置
  config.jwt = {
    secret: secret,
  };

  config.cors = {
    origin: '*', // 允许所有来源访问（正式环境建议换成具体域名）
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH,OPTIONS',
  };

  // 设置跨域白名单，允许全部
  config.security = {
    csrf: {
      enable: false,
      // 不需要进行 CSRF 校验的路由
      // ignore: (ctx) => {
      //   const ignorePaths = ["/user/login"];
      //   if (ignorePaths.includes(ctx.path)) {
      //     return true;
      //   }
      //   return false;
      // },
    },
    domainWhiteList: ["*"],
  };

  // 错误拦截
  config.onerror = {
    all(err, ctx) {
      console.error("server error", err);
      // const { app } = ctx;
      try {
        // 业务错误
        const { code, data } = JSON.parse(err.message);
        ctx.error(code, data);
      } catch (err) {
        // 服务错误
        console.error(err);
        ctx.body = "服务繁忙，请稍后再试";
        ctx.status = 500;
      }
    },
  };

  // add your user config here
  const userConfig = {
    myAppName: "egg server",
    inviteCode: inviteCode,
  };

  return {
    ...config,
    ...userConfig,
  };
};
